<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Facades\Artisan;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Modelos y Controladores
use App\Models\Animal;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\HealthRecordController;
use App\Http\Controllers\FeedRecordController;
use App\Http\Controllers\UserController;

// --- Home Route ---
Route::get('/', function () {
    return redirect()->route('dashboard');
})->middleware('auth');

Route::get('/welcome', function () {
    return redirect()->route('login');
})->name('welcome');

// --- Fortify Password Reset Routes ---
Route::middleware('guest')->group(function () {
    Route::get('/forgot-password', function () {
        return Inertia::render('auth/forgot-password');
    })->name('password.request');

    Route::post('/forgot-password', function (\Illuminate\Http\Request $request) {
        $request->validate(['email' => 'required|email|exists:users']);
        
        $status = Password::sendResetLink(
            $request->only('email')
        );
 
        return $status === \Illuminate\Support\Facades\Password::RESET_LINK_SENT
            ? back()->with(['status' => __($status)])
            : back()->withErrors(['email' => __($status)]);
    })->name('password.email');

    Route::get('/reset-password/{token}', function ($token) {
        return Inertia::render('auth/reset-password', [
            'token' => $token,
        ]);
    })->name('password.reset');

    Route::post('/reset-password', function (\Illuminate\Http\Request $request) {
        $request->validate([
            'token' => 'required',
            'email' => 'required|email|exists:users',
            'password' => 'required|min:8|confirmed',
        ]);

        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function ($user, $password) {
                $user->forceFill(['password' => Hash::make($password)])->save();
                event(new \Illuminate\Auth\Events\PasswordReset($user));
            }
        );

        return $status === \Illuminate\Support\Facades\Password::PASSWORD_RESET
            ? redirect()->route('login')->with('status', __($status))
            : back()->withErrors(['email' => __($status)]);
    })->name('password.update');
});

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
    Route::get('/animals', [AnimalController::class, 'index'])->name('animals.index');
    Route::get('/animals/create', [AnimalController::class, 'create'])->name('animals.create');
    Route::post('/animals', [AnimalController::class, 'store'])->name('animals.store');

    // 3. Módulo de control individual (Ver detalles y agregar registros)
    Route::get('/animals/{animal}', [AnimalController::class, 'show'])->name('animals.show');
    Route::post('/animals/{animal}/health-records', [HealthRecordController::class, 'store'])->name('health-records.store');
    Route::post('/animals/{animal}/feed-records', [FeedRecordController::class, 'store'])->name('feed-records.store');

    // 4. Health Records Module
    Route::get('/health-records', function () {
        $healthRecords = \App\Models\HealthRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->paginate(20);
        
        return Inertia::render('health-records/index', [
            'healthRecords' => $healthRecords
        ]);
    })->name('health-records.index');

    // 5. Feed Records Module
    Route::get('/feed-records', function () {
        $feedRecords = \App\Models\FeedRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->paginate(20);
        
        return Inertia::render('feed-records/index', [
            'feedRecords' => $feedRecords
        ]);
    })->name('feed-records.index');

    // 6. Reproductive Control Module
    Route::get('/reproductive-control', function () {
        $animals = Animal::where(function ($query) {
            $query->whereNotNull('mating_date')
                  ->orWhereNotNull('insemination_date')
                  ->orWhereNotNull('calving_date');
        })
        ->orderBy('created_at', 'desc')
        ->paginate(20);
        
        return Inertia::render('reproductive-control/index', [
            'animals' => $animals
        ]);
    })->name('reproductive-control.index');

    // 7. User Management Module (Admin only)
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::put('/users/{user}/role', [UserController::class, 'updateRole'])->name('users.updateRole');

});


Route::get('/instalar-bd', function () {
    try {
        // Ejecuta las migraciones
        Artisan::call('migrate', ['--force' => true]);
        
        // Ejecuta el seeder para crear tu usuario admin
        Artisan::call('db:seed', ['--force' => true]);
        
        return '¡Éxito! Base de datos migrada y usuario administrador creado en Supabase.';
    } catch (\Exception $e) {
        return 'Hubo un error: ' . $e->getMessage();
    }
});

// --- Configuraciones adicionales (Perfil, contraseñas, etc.) ---
require __DIR__.'/settings.php';