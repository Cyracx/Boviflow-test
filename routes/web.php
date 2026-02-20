<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Modelos y Controladores
use App\Models\Animal;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\HealthRecordController;
use App\Http\Controllers\FeedRecordController;

// --- Ruta de Inicio ---
Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

// --- Rutas Protegidas (Requieren autenticación) ---
Route::middleware(['auth', 'verified'])->group(function () {
    
    // 1. Dashboard (Centro de Comando de la Granja)
    Route::get('dashboard', function () {
        // Obtenemos todo el inventario con sus relaciones para la estructura de costos
        $animals = Animal::with(['healthRecords', 'feedRecords'])
            ->orderBy('created_at', 'desc')
            ->get();
            
        return Inertia::render('dashboard', [
            'animals' => $animals
        ]);
    })->name('dashboard');

    // 2. Tu módulo actual de inventario
    Route::get('/inventario', [AnimalController::class, 'index'])->name('animals.index');
    Route::post('/inventario', [AnimalController::class, 'store'])->name('animals.store');

    // 3. Módulo de control individual (Ver detalles y agregar registros)
    Route::get('/animals/{animal}', [AnimalController::class, 'show'])->name('animals.show');
    Route::post('/animals/{animal}/health-records', [HealthRecordController::class, 'store'])->name('health-records.store');
    Route::post('/animals/{animal}/feed-records', [FeedRecordController::class, 'store'])->name('feed-records.store');

});

// --- Configuraciones adicionales (Perfil, contraseñas, etc.) ---
require __DIR__.'/settings.php';