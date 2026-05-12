<?php

namespace App\Services;

use App\Enums\AlertLevel;
use App\Models\AlertNotification;
use App\Models\Animal;
use App\Models\User;
use App\Services\Notifications\OneSignalClient;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Log;

class AlertService
{
    private OneSignalClient $oneSignal;

    public function __construct(OneSignalClient $oneSignal)
    {
        $this->oneSignal = $oneSignal;
    }

    /**
     * Crear y enviar alerta (OneSignal + BD)
     */
    public function dispatch(
        Animal $animal,
        AlertLevel $level,
        string $title,
        string $message,
        string $type = 'general',
        ?int $userId = null
    ): AlertNotification {
        $alert = AlertNotification::create([
            'animal_id' => $animal->id,
            'user_id' => $userId ?? Auth::id(),
            'level' => $level,
            'title' => $title,
            'message' => $message,
            'type' => $type,
        ]);

        if ($level->shouldSendPush()) {
            $this->sendViaPush($title, $message, $animal, $type);
            $alert->update(['push_sent_at' => now()]);
        }

        Log::info("Alert dispatched for animal {$animal->ear_number}: {$title}", [
            'level' => $level->value,
            'type' => $type,
        ]);

        return $alert;
    }

    /**
     * Enviar por Push (OneSignal)
     */
    private function sendViaPush(
        string $title,
        string $message,
        Animal $animal,
        string $type = 'general'
    ): bool {
        $icon = $this->getAlertIcon($type);

        return $this->oneSignal->sendBroadcast(
            $title,
            $message,
            [
                'animal_id' => $animal->id,
                'animal_ear_number' => $animal->ear_number,
                'alert_type' => $type,
                'action_url' => "/animals/{$animal->id}",
            ],
            $icon
        );
    }

    /**
     * Mapear tipo de alerta a ícono
     */
    private function getAlertIcon(string $type): ?string
    {
        return match ($type) {
            'health' => 'Health',
            'breeding' => 'Breeding',
            'weight' => 'Weight',
            'vaccine' => 'Vaccine',
            'feed' => 'Feed',
            default => 'Alert',
        };
    }

    /**
     * Alertas automáticas por condiciones (Optimizadas con SQL)
     */
    public function checkHealthAlerts(): void
    {
        // CRÍTICA: Vaca con salud muy baja (usa cached_health_score para evitar N+1)
        $criticAnimals = Animal::where('status', 'active')
            ->where('cached_health_score', '<', 30)
            ->get();

        foreach ($criticAnimals as $animal) {
            $this->dispatch(
                $animal,
                AlertLevel::CRITICAL,
                "Salud crítica: {$animal->ear_number}",
                "El animal presenta un bajo score de salud ({$animal->cached_health_score}/100). Revisar registros médicos.",
                'health'
            );
        }
    }

    public function checkBreedingAlerts(): void
    {
        // ALTA: Animales próximos a parto
        $pregnantAnimals = Animal::where('status', 'active')
            ->where('calving_date', '<=', now()->addDays(14))
            ->where('calving_date', '>', now())
            ->get();

        foreach ($pregnantAnimals as $animal) {
            $daysUntilCalving = now()->diffInDays($animal->calving_date);

            $this->dispatch(
                $animal,
                AlertLevel::HIGH,
                "Parto próximo: {$animal->ear_number}",
                "Falta aproximadamente {$daysUntilCalving} días para el parto.",
                'breeding'
            );
        }
    }

    public function checkVaccineAlerts(): void
    {
        // MEDIA: Vacunas vencidas (optimizado con whereHas para evitar N+1)
        $animalsWithOverdueVaccines = Animal::where('status', 'active')
            ->whereHas('healthRecords', function ($query) {
                $query->where('next_dose_date', '<', now());
            }, '>=', 1) // Al menos 1 registro de vacuna vencida
            ->get();

        foreach ($animalsWithOverdueVaccines as $animal) {
            $this->dispatch(
                $animal,
                AlertLevel::MEDIUM,
                "Vacunación vencida: {$animal->ear_number}",
                "Este animal tiene vacunas vencidas. Programar revisión.",
                'vaccine'
            );
        }
    }

    /**
     * Alertas para corrales (sin animal específico)
     */
    public function dispatchPenAlert(
        int $userId,
        AlertLevel $level,
        string $title,
        string $message,
        string $type = 'general'
    ): AlertNotification {
        $alert = AlertNotification::create([
            'animal_id' => null,
            'user_id' => $userId,
            'level' => $level,
            'title' => $title,
            'message' => $message,
            'type' => $type,
        ]);

        if ($level->shouldSendPush()) {
            $this->oneSignal->sendBroadcast(
                $title,
                $message,
                [
                    'alert_type' => $type,
                ],
                $this->getAlertIcon($type)
            );
            $alert->update(['push_sent_at' => now()]);
        }

        Log::info("Pen alert dispatched: {$title}", [
            'level' => $level->value,
            'type' => $type,
            'user_id' => $userId,
        ]);

        return $alert;
    }
}
