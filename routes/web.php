<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Laravel\Fortify\Features;

// Modelos y Controladores
use App\Models\Animal;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\HealthRecordController;
use App\Http\Controllers\FeedRecordController;
use App\Http\Controllers\ReproductiveRecordController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\PDFController;
use App\Http\Controllers\AnalyticsController;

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

    // 1.5 Analytics Module (Gráficos y Estadísticas)
    Route::get('analytics', function () {
        return Inertia::render('analytics');
    })->name('analytics');

    // 1.6 Reports Module (Reportes PDF)
    Route::get('reports', function () {
        return Inertia::render('reports');
    })->name('reports.index');

    // 2. Tu módulo actual de inventario
    Route::get('/animals', [AnimalController::class, 'index'])->name('animals.index');
    Route::get('/animals/export', [AnimalController::class, 'export'])->name('animals.export');
    Route::get('/animals/import-template', [AnimalController::class, 'importTemplate'])->name('animals.import-template');
    Route::post('/animals/import', [AnimalController::class, 'import'])->name('animals.import');
    Route::get('/animals/create', [AnimalController::class, 'create'])->name('animals.create');
    Route::post('/animals', [AnimalController::class, 'store'])->name('animals.store');

    // 3. Módulo de control individual (Ver detalles y agregar registros)
    Route::get('/animals/{animal}', [AnimalController::class, 'show'])->name('animals.show');
    Route::post('/animals/{animal}/health-records', [HealthRecordController::class, 'store'])->name('health-records.store');
    Route::post('/animals/{animal}/feed-records', [FeedRecordController::class, 'store'])->name('feed-records.store');
    Route::post('/animals/{animal}/reproductive-records', [ReproductiveRecordController::class, 'store'])->name('reproductive-records.store');

    // 4. Health Records Module
    Route::get('/health-records', function () {
        $healthRecords = \App\Models\HealthRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->paginate(20);
        
        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);
        
        return Inertia::render('health-records/index', [
            'healthRecords' => $healthRecords,
            'animals' => $animals
        ]);
    })->name('health-records.index');

    // 5. Feed Records Module
    Route::get('/feed-records', function () {
        $feedRecords = \App\Models\FeedRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->paginate(20);
        
        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);
        
        return Inertia::render('feed-records/index', [
            'feedRecords' => $feedRecords,
            'animals' => $animals
        ]);
    })->name('feed-records.index');

    // 5.5 Reproductive Records Module (Standalone)
    Route::get('/reproductive-records', function () {
        $reproductiveRecords = \App\Models\ReproductiveRecord::with('animal')
            ->orderBy('created_at', 'desc')
            ->paginate(20);
        
        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);
        
        return Inertia::render('reproductive-records/index', [
            'reproductiveRecords' => $reproductiveRecords,
            'animals' => $animals
        ]);
    })->name('reproductive-records.index');

    // 6. Reproductive Control Module
    Route::get('/reproductive-control', function () {
        $animals = Animal::where(function ($query) {
            $query->whereNotNull('mating_date')
                  ->orWhereNotNull('insemination_date')
                  ->orWhereNotNull('calving_date');
        })
        ->orderBy('created_at', 'desc')
        ->paginate(20);
        
        $animals_list = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);
        
        return Inertia::render('reproductive-control/index', [
            'animals' => $animals,
            'animals_list' => $animals_list
        ]);
    })->name('reproductive-control.index');

    // 7. PDF Reports Module
    Route::get('/animals/{animal}/pdf', [PDFController::class, 'animalChart'])->name('animals.pdf');
    Route::get('/reports/feed-costs', [PDFController::class, 'feedCostsReport'])->name('reports.feed-costs');
    Route::get('/reports/health-inventory', [PDFController::class, 'healthInventory'])->name('reports.health-inventory');
    
    // Test PDF route
    Route::get('/test-pdf', function () {
        try {
            $html = '<html><body><h1>Test PDF</h1><p>If you see this, PDF generation works!</p></body></html>';
            $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadHTML($html);
            $output = $pdf->output();
            return response($output, 200)
                ->header('Content-Type', 'application/pdf')
                ->header('Content-Disposition', 'attachment; filename="test.pdf"')
                ->header('Content-Length', strlen($output));
        } catch (\Exception $e) {
            return response()->json(['error' => $e->getMessage(), 'trace' => $e->getTraceAsString()], 500);
        }
    })->name('test.pdf');

    // 8. Analytics API Endpoints
    Route::middleware('api.json')->group(function () {
        Route::get('/api/analytics/all', [AnalyticsController::class, 'getAllAnalytics'])->name('api.analytics.all');
        Route::get('/api/analytics/dashboard-stats', [AnalyticsController::class, 'getDashboardStats'])->name('api.analytics.dashboard-stats');
        Route::get('/api/analytics/species-distribution', [AnalyticsController::class, 'getSpeciesDistribution'])->name('api.analytics.species-distribution');
        Route::get('/api/analytics/weight-growth', [AnalyticsController::class, 'getWeightGrowth'])->name('api.analytics.weight-growth');
        Route::get('/api/analytics/cost-analysis', [AnalyticsController::class, 'getCostAnalysis'])->name('api.analytics.cost-analysis');
        Route::get('/api/analytics/monthly-expenses', [AnalyticsController::class, 'getMonthlyExpenses'])->name('api.analytics.monthly-expenses');
        Route::get('/api/analytics/health-alerts', [AnalyticsController::class, 'getHealthAlerts'])->name('api.analytics.health-alerts');
    });

    // 9. User Management Module (Admin only)
    Route::get('/users', [UserController::class, 'index'])->name('users.index');
    Route::get('/users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
    Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
    Route::put('/users/{user}/role', [UserController::class, 'updateRole'])->name('users.updateRole');
    Route::get('/api/users', [UserController::class, 'getUsers'])->name('api.users');

});

// --- Configuraciones adicionales (Perfil, contraseñas, etc.) ---
require __DIR__.'/settings.php';