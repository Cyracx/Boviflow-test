<?php

namespace App\Console\Commands;

use App\Enums\AlertLevel;
use App\Models\Animal;
use App\Services\AlertService;
use Illuminate\Console\Command;

class TestAlerts extends Command
{
    protected $signature = 'alerts:test {--animal=1 : Animal ID to test with}';
    protected $description = 'Test alert system (WhatsApp + Push)';

    public function handle(AlertService $alertService): int
    {
        $animalId = $this->option('animal');
        $animal = Animal::find($animalId);

        if (!$animal) {
            $this->error("Animal with ID {$animalId} not found");
            return 1;
        }

        $this->info("Testing alerts for animal: {$animal->ear_number}");
        $this->newLine();

        // Test CRITICAL
        $this->info('Sending CRITICAL alert...');
        $alertService->dispatch(
            $animal,
            AlertLevel::CRITICAL,
            '[CRITICA] TEST: Alert Crítica',
            'This is a test critical alert via WhatsApp + Push',
            'test'
        );
        $this->line('CRITICAL alert sent');

        // Test HIGH
        $this->info('Sending HIGH alert...');
        $alertService->dispatch(
            $animal,
            AlertLevel::HIGH,
            'TEST: Alert Alta',
            'This is a test high alert via Push',
            'test'
        );
        $this->line('HIGH alert sent');

        // Test MEDIUM
        $this->info('Sending MEDIUM alert...');
        $alertService->dispatch(
            $animal,
            AlertLevel::MEDIUM,
            '[MEDIA] TEST: Alert Media',
            'This is a test medium alert via Push',
            'test'
        );
        $this->line('MEDIUM alert sent');

        // Test LOW (no push)
        $this->info('Sending LOW alert (BD only)...');
        $alertService->dispatch(
            $animal,
            AlertLevel::LOW,
            '[BAJA] TEST: Alert Baja',
            'This is a test low alert (database only)',
            'test'
        );
        $this->line('LOW alert sent');

        $this->newLine();
        $this->info('All alerts tested successfully!');

        return 0;
    }
}
