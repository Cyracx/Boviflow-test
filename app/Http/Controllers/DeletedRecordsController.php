<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\ReproductiveRecord;
use App\Models\MilkRecord;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class DeletedRecordsController extends Controller
{
    /**
     * Mostrar lista de registros eliminados
     */
    public function index(): Response
    {
        $farmId = session('farm_id');

        $stats = [
            'animals' => Animal::onlyTrashed()->where('farm_id', $farmId)->count(),
            'health_records' => HealthRecord::onlyTrashed()->whereHas('animal', fn($q) => $q->where('farm_id', $farmId))->count(),
            'feed_records' => FeedRecord::onlyTrashed()->whereHas('animal', fn($q) => $q->where('farm_id', $farmId))->count(),
            'reproductive_records' => ReproductiveRecord::onlyTrashed()->whereHas('animal', fn($q) => $q->where('farm_id', $farmId))->count(),
        ];

        $deletedAnimals = Animal::onlyTrashed()
            ->where('farm_id', $farmId)
            ->select('id', 'uuid', 'ear_number', 'species_id', 'deleted_at', 'deleted_by', 'status')
            ->with('species')
            ->with('deletedByUser')
            ->orderBy('deleted_at', 'desc')
            ->get()
            ->map(function ($animal) {
                return [
                    ...$animal->toArray(),
                    'deletedByUser' => $animal->deletedByUser ? ['id' => $animal->deletedByUser->id, 'name' => $animal->deletedByUser->name] : null,
                ];
            });

        $deletedHealthRecords = HealthRecord::onlyTrashed()
            ->whereHas('animal', fn($q) => $q->where('farm_id', $farmId))
            ->select('id', 'animal_id', 'type', 'record_date', 'deleted_at', 'deleted_by', 'cost', 'medication_name')
            ->with('animal')
            ->with('deletedByUser')
            ->orderBy('deleted_at', 'desc')
            ->limit(100)
            ->get()
            ->map(function ($record) {
                return [
                    ...$record->toArray(),
                    'deletedByUser' => $record->deletedByUser ? ['id' => $record->deletedByUser->id, 'name' => $record->deletedByUser->name] : null,
                ];
            });

        $deletedFeedRecords = FeedRecord::onlyTrashed()
            ->whereHas('animal', fn($q) => $q->where('farm_id', $farmId))
            ->select('id', 'animal_id', 'feed_type', 'quantity_kg', 'deleted_at', 'deleted_by', 'cost')
            ->with('animal')
            ->with('deletedByUser')
            ->orderBy('deleted_at', 'desc')
            ->limit(100)
            ->get()
            ->map(function ($record) {
                return [
                    ...$record->toArray(),
                    'deletedByUser' => $record->deletedByUser ? ['id' => $record->deletedByUser->id, 'name' => $record->deletedByUser->name] : null,
                ];
            });

        return Inertia::render('deleted-records/index', [
            'stats' => $stats,
            'deletedAnimals' => $deletedAnimals,
            'deletedHealthRecords' => $deletedHealthRecords,
            'deletedFeedRecords' => $deletedFeedRecords,
        ]);
    }

    /**
     * Restaurar un registro eliminado
     */
    public function restore(Request $request)
    {
        $request->validate([
            'type' => 'required|in:animal,health,feed,reproductive,milk',
            'id' => 'required|integer',
        ]);

        $modelMap = [
            'animal' => Animal::class,
            'health' => HealthRecord::class,
            'feed' => FeedRecord::class,
            'reproductive' => ReproductiveRecord::class,
            'milk' => MilkRecord::class,
        ];

        $modelClass = $modelMap[$request->type];
        $record = $modelClass::onlyTrashed()->find($request->id);

        if (!$record) {
            return back()->with('error', 'Registro no encontrado');
        }

        // Verificar que el registro pertenece a la granja del usuario
        $farmId = session('farm_id');
        $recordFarmId = isset($record->farm_id) ? $record->farm_id : ($record->animal->farm_id ?? null);
        if ($farmId && $recordFarmId !== $farmId) {
            abort(403);
        }

        $record->restore();

        // Registrar la acción
        Log::info("Usuario {$request->user()->email} restauró registro de tipo {$request->type} (ID: {$request->id})");

        return back()->with('success', 'Registro restaurado correctamente');
    }

    /**
     * Restaurar múltiples registros
     */
    public function restoreMultiple(Request $request)
    {
        $request->validate([
            'type' => 'required|in:animal,health,feed,reproductive,milk',
            'ids' => 'required|array|min:1',
            'ids.*' => 'integer',
        ]);

        $modelMap = [
            'animal' => Animal::class,
            'health' => HealthRecord::class,
            'feed' => FeedRecord::class,
            'reproductive' => ReproductiveRecord::class,
            'milk' => MilkRecord::class,
        ];

        $modelClass = $modelMap[$request->type];
        $count = $modelClass::onlyTrashed()->whereIn('id', $request->ids)->restore();

        Log::info("Usuario {$request->user()->email} restauró {$count} registros de tipo {$request->type}");

        return back()->with('success', "{$count} registros restaurados correctamente");
    }

    /**
     * Eliminar permanentemente un registro
     */
    public function forceDelete(Request $request)
    {
        $request->validate([
            'type' => 'required|in:animal,health,feed,reproductive,milk',
            'id' => 'required|integer',
        ]);

        $modelMap = [
            'animal' => Animal::class,
            'health' => HealthRecord::class,
            'feed' => FeedRecord::class,
            'reproductive' => ReproductiveRecord::class,
            'milk' => MilkRecord::class,
        ];

        $modelClass = $modelMap[$request->type];
        $record = $modelClass::onlyTrashed()->find($request->id);

        if (!$record) {
            return back()->with('error', 'Registro no encontrado');
        }

        // Verificar que el registro pertenece a la granja del usuario
        $farmId = session('farm_id');
        $recordFarmId = isset($record->farm_id) ? $record->farm_id : ($record->animal->farm_id ?? null);
        if ($farmId && $recordFarmId !== $farmId) {
            abort(403);
        }

        $displayName = $this->getDisplayName($record, $request->type);
        $record->forceDelete();

        Log::warning("Usuario {$request->user()->email} eliminó permanentemente: {$displayName}");

        return back()->with('success', 'Registro eliminado permanentemente');
    }

    /**
     * Obtener nombre legible del registro
     */
    private function getDisplayName(mixed $record, string $type): string
    {
        if ($type === 'animal') {
            return "Animal {$record->ear_number}";
        } elseif ($type === 'health') {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro de Salud de {$name}";
        } elseif ($type === 'feed') {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro de Alimentación de {$name}";
        } elseif ($type === 'reproductive') {
            $animal = Animal::withTrashed()->find($record->animal_id);
            $name = $animal ? $animal->ear_number : 'Unknown';
            return "Registro Reproductivo de {$name}";
        } else {
            return "Registro #{$record->id}";
        }
    }
}
