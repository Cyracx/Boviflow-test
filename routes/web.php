<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Illuminate\Support\Facades\Log;

// Modelos y Controladores
use App\Models\Animal;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\CorralController;
use App\Http\Controllers\AnimalPenMovementController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\GenealogyController;
use App\Http\Controllers\AlertController;
use App\Http\Controllers\HealthRecordController;
use App\Http\Controllers\FeedRecordController;
use App\Http\Controllers\ReproductiveRecordController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\FoodInventoryController;
use App\Http\Controllers\MedicineInventoryController;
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

// --- CSRF Token Route ---
Route::get('/api/csrf-token', function (\Illuminate\Http\Request $request) {
    return response()->json([
        'csrf_token' => csrf_token(),
    ]);
});

// --- Email Verification Routes (Nuevos usuarios) ---
Route::middleware('guest')->group(function () {
    Route::get('/verify-email', function () {
        return Inertia::render('auth/verify-email');
    })->name('verify.email');
});

// --- Email Verification API Routes (Sin CSRF requerido) ---
Route::middleware('guest')->withoutMiddleware(\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class)->group(function () {
    Route::post('/api/resend-code', function (\Illuminate\Http\Request $request) {
        $request->validate([
            'email' => 'required|email|exists:users',
        ]);

        $user = \App\Models\User::where('email', $request->email)->first();

        if (!$user) {
            return response()->json(
                ['message' => __('Usuario no encontrado.')],
                404
            );
        }

        // Generar nuevo código de verificación
        $verificationCode = \App\Models\VerificationCode::createForEmail($request->email);

        // Enviar correo con el código
        \App\Jobs\SendVerificationCodeJob::dispatch($request->email, $user->name, $verificationCode->code);

        return response()->json([
            'message' => __('Se ha reenviado el código de verificación a tu correo electrónico.'),
            'email' => $request->email,
        ]);
    })->name('api.resend-code');

    Route::post('/api/verify-code', function (\Illuminate\Http\Request $request) {
        $request->validate([
            'email' => 'required|email|exists:users',
            'code' => 'required|string|size:6',
        ]);

        $verified = \App\Models\VerificationCode::isValid($request->email, $request->code);

        if (!$verified) {
            return response()->json(
                ['message' => __('El código ingresado es inválido o ha expirado.')],
                422
            );
        }

        $verified->markAsVerified();

        return response()->json([
            'message' => __('Código verificado correctamente.'),
            'email' => $request->email,
        ]);
    })->name('api.verify-code');

    Route::post('/api/set-password', function (\Illuminate\Http\Request $request) {
        \Illuminate\Support\Facades\Log::info('=== SET-PASSWORD ROUTE START ===');
        \Illuminate\Support\Facades\Log::info('Email: ' . $request->email);

        $request->validate([
            'email' => 'required|email|exists:users',
            'password' => 'required|min:8|confirmed',
        ]);

        \Illuminate\Support\Facades\Log::info('Validation passed');

        // Verificar que el código fue validado
        $verified = \App\Models\VerificationCode::where('email', $request->email)
            ->where('verified', true)
            ->latest()
            ->first();

        if (!$verified) {
            \Illuminate\Support\Facades\Log::warning('Verification code not found for: ' . $request->email);
            return response()->json(
                ['message' => __('Debes verificar tu código primero.')],
                422
            );
        }

        \Illuminate\Support\Facades\Log::info('Verification code found');

        $user = \App\Models\User::where('email', $request->email)->first();

        if (!$user) {
            \Illuminate\Support\Facades\Log::error('User not found: ' . $request->email);
            return response()->json(
                ['message' => __('Usuario no encontrado.')],
                404
            );
        }

        \Illuminate\Support\Facades\Log::info('User found: ' . $user->id);

        // Generar token seguro de acceso
        $accessToken = \Illuminate\Support\Str::random(60);

        \Illuminate\Support\Facades\Log::info('Generated token: ' . $accessToken);

        // Establecer contraseña, marcar como verificado y guardar token
        \Illuminate\Support\Facades\Log::info('Attempting update with:');
        \Illuminate\Support\Facades\Log::info('- access_token: ' . $accessToken);
        \Illuminate\Support\Facades\Log::info('- can_access: false');
        \Illuminate\Support\Facades\Log::info('- email_verified_at: ' . now());

        $updateResult = $user->update([
            'password' => Hash::make($request->password),
            'email_verified_at' => now(),
            'access_token' => $accessToken,
            'can_access' => false, // Requiere confirmación de email
        ]);

        \Illuminate\Support\Facades\Log::info('Update result: ' . ($updateResult ? 'SUCCESS' : 'FAILED'));

        // Verificar que se guardó
        $user->refresh();
        \Illuminate\Support\Facades\Log::info('After refresh:');
        \Illuminate\Support\Facades\Log::info('- access_token from DB: ' . ($user->access_token ?? 'NULL'));
        \Illuminate\Support\Facades\Log::info('- can_access from DB: ' . ($user->can_access ? 'true' : 'false'));

        // Marcar todos los códigos como usados
        \App\Models\VerificationCode::where('email', $request->email)->delete();

        // Enviar email de confirmación de acceso
        \App\Jobs\SendAccessConfirmationJob::dispatch($request->email, $user->name, $accessToken);

        \Illuminate\Support\Facades\Log::info('Access confirmation job dispatched');
        \Illuminate\Support\Facades\Log::info('=== SET-PASSWORD ROUTE END ===');

        return response()->json([
            'message' => __('Contraseña establecida correctamente. Se envió un email de confirmación a tu correo.'),
        ]);
    })->name('api.set-password');
});

// --- Access Confirmation Routes (Sin protección, accesibles por token) ---
Route::withoutMiddleware(\Illuminate\Foundation\Http\Middleware\VerifyCsrfToken::class)->group(function () {
    // Ruta compatible para emails antiguos con /api/confirm-access
    Route::get('/api/confirm-access/{token}', function (\Illuminate\Http\Request $request, string $token) {
        \Illuminate\Support\Facades\Log::info('Intento de confirmación con token: ' . $token);

        $user = \App\Models\User::where('access_token', $token)->first();

        if (!$user) {
            \Illuminate\Support\Facades\Log::warning('Token no encontrado en BD: ' . $token);
            // Debug: mostrar todos los tokens
            $allUsers = \App\Models\User::whereNotNull('access_token')->get();
            \Illuminate\Support\Facades\Log::info('Usuarios con tokens en BD: ' . count($allUsers));
            foreach ($allUsers as $u) {
                \Illuminate\Support\Facades\Log::info('Usuario: ' . $u->email . ', Token: ' . substr($u->access_token, 0, 10) . '...');
            }

            return Inertia::render('auth/access-confirmation', [
                'status' => 'invalid',
                'message' => __('El enlace de confirmación es inválido o ha expirado.'),
            ]);
        }

        // Activar acceso y limpiar token
        $user->update([
            'access_token' => null,
            'can_access' => true,
        ]);

        return Inertia::render('auth/access-confirmation', [
            'status' => 'success',
            'message' => __('¡Acceso confirmado exitosamente! Ya puedes iniciar sesión en Boviflow.'),
        ]);
    })->name('api.confirm-access');

    Route::get('/confirm-access/{token}', function (\Illuminate\Http\Request $request, string $token) {
        $user = \App\Models\User::where('access_token', $token)->first();

        if (!$user) {
            return Inertia::render('auth/access-confirmation', [
                'status' => 'invalid',
                'message' => __('El enlace de confirmación es inválido o ha expirado.'),
            ]);
        }

        // Activar acceso y limpiar token
        $user->update([
            'access_token' => null,
            'can_access' => true,
        ]);

        return Inertia::render('auth/access-confirmation', [
            'status' => 'success',
            'message' => __('¡Acceso confirmado exitosamente! Ya puedes iniciar sesión en Boviflow.'),
        ]);
    })->name('confirm-access');
});

// --- Rutas Protegidas (Requieren autenticación) ---
Route::middleware(['auth', 'verified'])->group(function () {

    // 1. Dashboard (Centro de Comando de la Granja)
    Route::get('dashboard', function () {
        // Cache de 5 minutos
        $animals = cache()->remember('dashboard.animals', 300, function () {
            return Animal::select(['id', 'ear_number', 'sex', 'breed', 'birth_date', 'current_weight', 'birth_weight', 'status', 'calving_date', 'insemination_date', 'cached_total_cost'])
                ->orderBy('created_at', 'desc')
                ->get();
        });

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

    // NIVEL 2.1: Calendar Route
    Route::get('/calendar', function () {
        return Inertia::render('calendar/index');
    })->name('calendar.index');

    Route::get('/api/calendar/events', [CalendarController::class, 'getEvents'])->name('calendar.events');

    // NIVEL 2.2: Genealogy Tree Route
    Route::get('/genealogy', function () {
        $animals = Animal::query()
            ->withSum('healthRecords', 'cost')
            ->withSum('feedRecords', 'cost')
            ->get()
            ->map(function ($animal) {
                $animal->total_cost = $animal->health_records_sum_cost + $animal->feed_records_sum_cost;
                return $animal;
            });

        return Inertia::render('genealogy/index', [
            'animals' => [
                'data' => $animals,
                'meta' => [
                    'current_page' => 1,
                    'total' => $animals->count(),
                    'per_page' => $animals->count(),
                ],
                'links' => []
            ]
        ]);
    })->name('genealogy.index');

    Route::get('/genealogy/{animal}', function (Animal $animal) {
        return Inertia::render('genealogy/tree', [
            'animal' => $animal
        ]);
    })->name('genealogy.tree');

    // API Genealogy Routes
    Route::get('/api/genealogy/{animal}/tree', [GenealogyController::class, 'getTree'])->name('genealogy.api.tree');
    Route::get('/api/genealogy/{animal}/parents', [GenealogyController::class, 'getParents'])->name('genealogy.api.parents');
    Route::get('/api/genealogy/{animal}/children', [GenealogyController::class, 'getChildren'])->name('genealogy.api.children');
    Route::get('/api/genealogy/{animal}/siblings', [GenealogyController::class, 'getSiblings'])->name('genealogy.api.siblings');
    Route::post('/api/genealogy/{animal}/relations', [GenealogyController::class, 'updateRelations'])->name('genealogy.api.update');
    // NIVEL 2.3: Alert System Routes (WhatsApp + Push)
    Route::get('/api/alerts/unread', [AlertController::class, 'unread'])->name('alerts.unread');
    Route::get('/api/alerts', [AlertController::class, 'index'])->name('alerts.index');
    Route::get('/api/alerts/stats', [AlertController::class, 'stats'])->name('alerts.stats');
    Route::post('/api/alerts/{alert}/read', [AlertController::class, 'markAsRead'])->name('alerts.mark-read');
    Route::post('/api/alerts/read-all', [AlertController::class, 'markAllAsRead'])->name('alerts.mark-all-read');
    Route::delete('/api/alerts/{alert}', [AlertController::class, 'destroy'])->name('alerts.destroy');
    // 2. Tu módulo actual de inventario
    Route::get('/animals', [AnimalController::class, 'index'])->name('animals.index');
    Route::get('/animals/export', [AnimalController::class, 'export'])->name('animals.export');
    Route::get('/animals/import-template', [AnimalController::class, 'importTemplate'])->name('animals.import-template');
    Route::post('/animals/import', [AnimalController::class, 'import'])->name('animals.import');
    Route::get('/animals/create', [AnimalController::class, 'create'])->name('animals.create');
    Route::post('/animals', [AnimalController::class, 'store'])->name('animals.store');
    Route::put('/animals/{animal}', [AnimalController::class, 'update'])->name('animals.update');

    // 3. Módulo de control individual (Ver detalles y agregar registros)
    Route::get('/animals/{animal}', [AnimalController::class, 'show'])->name('animals.show');
    Route::get('/animals/{animal}/qrcode', [AnimalController::class, 'qrCode'])->name('animals.qrcode');
    Route::put('/animals/{animal}/reproductive-dates', [AnimalController::class, 'updateReproductiveDates'])->name('animals.update-reproductive-dates');
    Route::post('/animals/{animal}/health-records', [HealthRecordController::class, 'store'])->name('health-records.store');
    Route::put('/health-records/{healthRecord}', [HealthRecordController::class, 'update'])->name('health-records.update');
    Route::delete('/health-records/{healthRecord}', [HealthRecordController::class, 'destroy'])->name('health-records.destroy');
    Route::post('/animals/{animal}/feed-records', [FeedRecordController::class, 'store'])->name('feed-records.store');
    Route::put('/feed-records/{feedRecord}', [FeedRecordController::class, 'update'])->name('feed-records.update');
    Route::delete('/feed-records/{feedRecord}', [FeedRecordController::class, 'destroy'])->name('feed-records.destroy');
    Route::post('/animals/{animal}/reproductive-records', [ReproductiveRecordController::class, 'store'])->name('reproductive-records.store');
    Route::put('/reproductive-records/{reproductiveRecord}', [ReproductiveRecordController::class, 'update'])->name('reproductive-records.update');
    Route::delete('/reproductive-records/{reproductiveRecord}', [ReproductiveRecordController::class, 'destroy'])->name('reproductive-records.destroy');

    // 3.5 Corral Management Module (Gestión de Corrales y Movimientos)
    Route::get('/corrals', [CorralController::class, 'index'])->name('corrals.index');
    Route::get('/corrals/create', [CorralController::class, 'create'])->name('corrals.create');
    Route::post('/corrals', [CorralController::class, 'store'])->name('corrals.store');
    Route::get('/corrals/{corral}', [CorralController::class, 'show'])->name('corrals.show');
    Route::get('/corrals/{corral}/edit', [CorralController::class, 'edit'])->name('corrals.edit');
    Route::put('/corrals/{corral}', [CorralController::class, 'update'])->name('corrals.update');
    Route::delete('/corrals/{corral}', [CorralController::class, 'destroy'])->name('corrals.destroy');
    Route::get('/api/corrals/{corral}/animals', [CorralController::class, 'getCurrentAnimals'])->name('corrals.api.animals');

    // Pen Movements Routes
    Route::get('/pen-movements', [AnimalPenMovementController::class, 'index'])->name('pen-movements.index');
    Route::get('/animals/{animal}/pen-movements', [AnimalPenMovementController::class, 'animalHistory'])->name('pen-movements.animal-history');
    Route::post('/animals/{animal}/move-to-corral', [AnimalPenMovementController::class, 'moveAnimal'])->name('pen-movements.move');
    Route::post('/animals/{animal}/exit-corral', [AnimalPenMovementController::class, 'exitCorral'])->name('pen-movements.exit');
    Route::get('/api/animals/{animal}/pen-movements', [AnimalPenMovementController::class, 'getAnimalMovements'])->name('pen-movements.api.animal');
    Route::get('/api/corrals/{corral}/movements', [AnimalPenMovementController::class, 'getCorralHistory'])->name('pen-movements.api.corral');

    // 3.6 Inventory Module (Inventarios de Alimentos y Medicamentos)
    Route::resource('food-inventory', FoodInventoryController::class);
    Route::resource('medicine-inventory', MedicineInventoryController::class);

    // 4. Health Records Module
    Route::get('/health-records', function () {
        $healthRecords = \App\Models\HealthRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->get();

        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);

        return Inertia::render('health-records/index', [
            'healthRecords' => [
                'data' => $healthRecords,
                'total' => $healthRecords->count(),
                'per_page' => $healthRecords->count(),
                'current_page' => 1,
                'last_page' => 1
            ],
            'animals' => $animals
        ]);
    })->name('health-records.index');

    // 5. Feed Records Module
    Route::get('/feed-records', function () {
        $feedRecords = \App\Models\FeedRecord::with('animal')
            ->orderBy('record_date', 'desc')
            ->get();

        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);

        return Inertia::render('feed-records/index', [
            'feedRecords' => [
                'data' => $feedRecords,
                'total' => $feedRecords->count(),
                'per_page' => $feedRecords->count(),
                'current_page' => 1,
                'last_page' => 1
            ],
            'animals' => $animals
        ]);
    })->name('feed-records.index');

    // 5.5 Reproductive Records Module (Standalone)
    Route::get('/reproductive-records', function () {
        $reproductiveRecords = \App\Models\ReproductiveRecord::with('animal')
            ->orderBy('created_at', 'desc')
            ->get();

        $animals = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);

        return Inertia::render('reproductive-records/index', [
            'reproductiveRecords' => [
                'data' => $reproductiveRecords,
                'total' => $reproductiveRecords->count(),
                'per_page' => $reproductiveRecords->count(),
                'current_page' => 1,
                'last_page' => 1
            ],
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
            ->get();

        $animals_list = Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex']);

        return Inertia::render('reproductive-control/index', [
            'animals' => [
                'data' => $animals,
                'total' => $animals->count(),
                'per_page' => $animals->count(),
                'current_page' => 1,
                'last_page' => 1
            ],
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
    Route::middleware('api.json', 'throttle:30,1')->group(function () {
        Route::get('/api/analytics/all', [AnalyticsController::class, 'getAllAnalytics'])->name('api.analytics.all');
        Route::get('/api/analytics/dashboard-stats', [AnalyticsController::class, 'getDashboardStats'])->name('api.analytics.dashboard-stats');
        Route::get('/api/analytics/species-distribution', [AnalyticsController::class, 'getSpeciesDistribution'])->name('api.analytics.species-distribution');
        Route::get('/api/analytics/weight-growth', [AnalyticsController::class, 'getWeightGrowth'])->name('api.analytics.weight-growth');
        Route::get('/api/analytics/cost-analysis', [AnalyticsController::class, 'getCostAnalysis'])->name('api.analytics.cost-analysis');
        Route::get('/api/analytics/monthly-expenses', [AnalyticsController::class, 'getMonthlyExpenses'])->name('api.analytics.monthly-expenses');
        Route::get('/api/analytics/health-alerts', [AnalyticsController::class, 'getHealthAlerts'])->name('api.analytics.health-alerts');
    });

    Route::get('/api/animals/list', function () {
        return Animal::orderBy('ear_number')->get(['id', 'ear_number', 'sex', 'status']);
    })->name('api.animals.list');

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
require __DIR__ . '/settings.php';
