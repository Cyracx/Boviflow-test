<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\FarmController;
use App\Http\Controllers\AnimalController;
use App\Http\Controllers\CorralController;
use App\Http\Controllers\AnimalPenMovementController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\GenealogyController;
use App\Http\Controllers\AlertController;
use App\Http\Controllers\HealthRecordController;
use App\Http\Controllers\FeedRecordController;
use App\Http\Controllers\ReproductiveRecordController;
use App\Http\Controllers\FoodInventoryController;
use App\Http\Controllers\MedicineInventoryController;
use App\Http\Controllers\PDFController;
use App\Http\Controllers\AnalyticsController;
use App\Http\Controllers\SpeciesController;
use App\Http\Controllers\SpeciesReportController;

// ================ FARM MANAGEMENT ROUTES (Non-scoped) ================
// Farm listing and basic management (no farm context required)
Route::get('/farms', [FarmController::class, 'index'])->name('farms.index');
Route::post('/farms', [FarmController::class, 'store'])->name('farms.store');
Route::get('/farms/{farm}', [FarmController::class, 'show'])->name('farms.show');
Route::put('/farms/{farm}', [FarmController::class, 'update'])->name('farms.update');
Route::delete('/farms/{farm}', [FarmController::class, 'destroy'])->name('farms.destroy');

// Farm user management
Route::post('/farms/{farm}/users', [FarmController::class, 'addUser'])->name('farms.users.add');
Route::put('/farms/{farm}/users/{user}/role', [FarmController::class, 'updateUserRole'])->name('farms.users.update-role');
Route::delete('/farms/{farm}/users/{user}', [FarmController::class, 'removeUser'])->name('farms.users.remove');

// Switch current farm in session
Route::post('/farms/{farm}/switch', [FarmController::class, 'switchFarm'])->name('farms.switch');

// ================ FARM-SCOPED DATA ROUTES ================
// All data operations scoped to a specific farm
Route::middleware(['EnsureFarmAccessible', 'ScopeTenantQueries'])
    ->prefix('farms/{farm}')
    ->name('farm.')
    ->group(function () {

        // Dashboard
        Route::get('/dashboard', function () {
            $animals = cache()->remember('dashboard.animals.' . session('farm_id'), 300, function () {
                return \App\Models\Animal::select([
                    'id',
                    'uuid',
                    'ear_number',
                    'sex',
                    'breed',
                    'species_id',
                    'birth_date',
                    'birth_weight',
                    'current_weight',
                    'status',
                    'purpose',
                    'cached_health_score'
                ])
                    ->with('species')
                    ->withSum('healthRecords', 'cost')
                    ->withSum('feedRecords', 'cost')
                    ->orderBy('created_at', 'desc')
                    ->get()
                    ->map(function ($animal) {
                        $totalCost = ($animal->health_records_sum_cost ?? 0) +
                            ($animal->feed_records_sum_cost ?? 0);
                        return [
                            'id' => $animal->id,
                            'uuid' => $animal->uuid,
                            'ear_number' => $animal->ear_number,
                            'sex' => $animal->sex,
                            'breed' => $animal->breed,
                            'species_id' => $animal->species_id,
                            'species' => $animal->species ? [
                                'id' => $animal->species->id,
                                'name' => $animal->species->name,
                            ] : null,
                            'birth_date' => $animal->birth_date?->format('Y-m-d'),
                            'birth_weight' => $animal->birth_weight,
                            'current_weight' => $animal->current_weight,
                            'status' => $animal->status,
                            'purpose' => $animal->purpose,
                            'total_cost' => $totalCost,
                            'total_cost_formatted' => '$' . number_format($totalCost, 2, ',', '.') . ' MXN',
                            'cached_health_score' => $animal->cached_health_score,
                        ];
                    });
            });

            return \Inertia\Inertia::render('dashboard', ['animals' => $animals]);
        })->name('dashboard');

        // Analytics Module
        Route::get('/analytics', function () {
            return \Inertia\Inertia::render('analytics');
        })->name('analytics');

        // Reports Module
        Route::get('/reports', function () {
            return \Inertia\Inertia::render('reports');
        })->name('reports.index');

        // Calendar Route
        Route::get('/calendar', function () {
            return \Inertia\Inertia::render('calendar/index');
        })->name('calendar.index');
        Route::get('/api/calendar/events', [CalendarController::class, 'getEvents'])->name('calendar.events');

        // Genealogy Routes
        Route::get('/genealogy', function () {
            $animals = \App\Models\Animal::query()
                ->withSum('healthRecords', 'cost')
                ->withSum('feedRecords', 'cost')
                ->get()
                ->map(function ($animal) {
                    $animal->total_cost = $animal->health_records_sum_cost + $animal->feed_records_sum_cost;
                    return $animal;
                });

            return \Inertia\Inertia::render('genealogy/index', [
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

        Route::get('/genealogy/{animal}', function (\App\Models\Animal $animal) {
            return \Inertia\Inertia::render('genealogy/tree', ['animal' => $animal]);
        })->name('genealogy.tree');

        Route::get('/api/genealogy/{animal}/tree', [GenealogyController::class, 'getTree'])->name('genealogy.api.tree');
        Route::get('/api/genealogy/{animal}/parents', [GenealogyController::class, 'getParents'])->name('genealogy.api.parents');
        Route::get('/api/genealogy/{animal}/children', [GenealogyController::class, 'getChildren'])->name('genealogy.api.children');
        Route::get('/api/genealogy/{animal}/siblings', [GenealogyController::class, 'getSiblings'])->name('genealogy.api.siblings');
        Route::post('/api/genealogy/{animal}/relations', [GenealogyController::class, 'updateRelations'])->name('genealogy.api.update');

        // Alert System Routes
        Route::get('/api/alerts/unread', [AlertController::class, 'unread'])->name('alerts.unread');
        Route::get('/api/alerts', [AlertController::class, 'index'])->name('alerts.index');
        Route::get('/api/alerts/stats', [AlertController::class, 'stats'])->name('alerts.stats');
        Route::post('/api/alerts/{alert}/read', [AlertController::class, 'markAsRead'])->name('alerts.mark-read');
        Route::post('/api/alerts/read-all', [AlertController::class, 'markAllAsRead'])->name('alerts.mark-all-read');
        Route::delete('/api/alerts/{alert}', [AlertController::class, 'destroy'])->name('alerts.destroy');

        // Animals Management
        Route::get('/animals', [AnimalController::class, 'index'])->name('animals.index');
        Route::get('/animals/export', [AnimalController::class, 'export'])->name('animals.export');
        Route::get('/animals/import-template', [AnimalController::class, 'importTemplate'])->name('animals.import-template');
        Route::post('/animals/import', [AnimalController::class, 'import'])->name('animals.import');
        Route::get('/animals/create', [AnimalController::class, 'create'])->name('animals.create');
        Route::post('/animals', [AnimalController::class, 'store'])->name('animals.store');
        Route::get('/animals/{animal}', [AnimalController::class, 'show'])->name('animals.show');
        Route::get('/animals/{animal}/qrcode', [AnimalController::class, 'qrCode'])->name('animals.qrcode');
        Route::put('/animals/{animal}', [AnimalController::class, 'update'])->name('animals.update');
        Route::delete('/animals/{animal}', [AnimalController::class, 'destroy'])->name('animals.destroy');
        Route::put('/animals/{animal}/reproductive-dates', [AnimalController::class, 'updateReproductiveDates'])->name('animals.update-reproductive-dates');

        // Health Records
        Route::post('/animals/{animal}/health-records', [HealthRecordController::class, 'store'])->name('health-records.store');
        Route::put('/health-records/{healthRecord}', [HealthRecordController::class, 'update'])->name('health-records.update');
        Route::delete('/health-records/{healthRecord}', [HealthRecordController::class, 'destroy'])->name('health-records.destroy');

        Route::get('/health-records', function () {
            $healthRecords = \App\Models\HealthRecord::with(['animal' => function ($q) {
                $q->select('id', 'uuid', 'ear_number', 'sex');
            }])->orderBy('record_date', 'desc')->get();

            $animals = \App\Models\Animal::orderBy('ear_number')->get(['id', 'uuid', 'ear_number', 'sex']);

            return \Inertia\Inertia::render('health-records/index', [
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

        // Feed Records
        Route::post('/animals/{animal}/feed-records', [FeedRecordController::class, 'store'])->name('feed-records.store');
        Route::put('/feed-records/{feedRecord}', [FeedRecordController::class, 'update'])->name('feed-records.update');
        Route::delete('/feed-records/{feedRecord}', [FeedRecordController::class, 'destroy'])->name('feed-records.destroy');

        Route::get('/feed-records', function () {
            $feedRecords = \App\Models\FeedRecord::with(['animal' => function ($q) {
                $q->select('id', 'uuid', 'ear_number', 'sex');
            }])->orderBy('record_date', 'desc')->get();

            $animals = \App\Models\Animal::orderBy('ear_number')->get(['id', 'uuid', 'ear_number', 'sex']);

            return \Inertia\Inertia::render('feed-records/index', [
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

        // Reproductive Records
        Route::post('/animals/{animal}/reproductive-records', [ReproductiveRecordController::class, 'store'])->name('reproductive-records.store');
        Route::put('/reproductive-records/{reproductiveRecord}', [ReproductiveRecordController::class, 'update'])->name('reproductive-records.update');
        Route::delete('/reproductive-records/{reproductiveRecord}', [ReproductiveRecordController::class, 'destroy'])->name('reproductive-records.destroy');

        Route::get('/reproductive-records', function () {
            $records = \App\Models\ReproductiveRecord::with(['animal' => function ($q) {
                $q->select('id', 'uuid', 'ear_number', 'sex');
            }])->orderBy('created_at', 'desc')->get();

            $animals = \App\Models\Animal::orderBy('ear_number')->get(['id', 'uuid', 'ear_number', 'sex']);

            return \Inertia\Inertia::render('reproductive-records/index', [
                'reproductiveRecords' => [
                    'data' => $records,
                    'total' => $records->count(),
                    'per_page' => $records->count(),
                    'current_page' => 1,
                    'last_page' => 1
                ],
                'animals' => $animals
            ]);
        })->name('reproductive-records.index');

        // Corral Management
        Route::get('/corrals', [CorralController::class, 'index'])->name('corrals.index');
        Route::get('/corrals/create', [CorralController::class, 'create'])->name('corrals.create');
        Route::post('/corrals', [CorralController::class, 'store'])->name('corrals.store');
        Route::get('/corrals/{corral}', [CorralController::class, 'show'])->name('corrals.show');
        Route::get('/corrals/{corral}/edit', [CorralController::class, 'edit'])->name('corrals.edit');
        Route::put('/corrals/{corral}', [CorralController::class, 'update'])->name('corrals.update');
        Route::delete('/corrals/{corral}', [CorralController::class, 'destroy'])->name('corrals.destroy');
        Route::get('/api/corrals/{corral}/animals', [CorralController::class, 'getCurrentAnimals'])->name('corrals.api.animals');

        // Pen Movements
        Route::get('/pen-movements', [AnimalPenMovementController::class, 'index'])->name('pen-movements.index');
        Route::get('/animals/{animal}/pen-movements', [AnimalPenMovementController::class, 'animalHistory'])->name('pen-movements.animal-history');
        Route::post('/animals/{animal}/move-to-corral', [AnimalPenMovementController::class, 'moveAnimal'])->name('pen-movements.move');
        Route::post('/animals/{animal}/exit-corral', [AnimalPenMovementController::class, 'exitCorral'])->name('pen-movements.exit');
        Route::get('/api/animals/{animal}/pen-movements', [AnimalPenMovementController::class, 'getAnimalMovements'])->name('pen-movements.api.animal');
        Route::get('/api/corrals/{corral}/movements', [AnimalPenMovementController::class, 'getCorralHistory'])->name('pen-movements.api.corral');

        // Inventory
        Route::resource('food-inventory', FoodInventoryController::class);
        Route::resource('medicine-inventory', MedicineInventoryController::class);

        // Species API Routes
        Route::prefix('api')->group(function () {
            Route::get('/species', [SpeciesController::class, 'index'])->name('api.species.index');
            Route::get('/species/{species}', [SpeciesController::class, 'show'])->name('api.species.show');
            Route::get('/species/selector/list', [SpeciesController::class, 'selectorList'])->name('api.species.selector');

            Route::get('/animal/{animal}/compare', [SpeciesReportController::class, 'compareAnimal'])->name('api.animal.compare');
            Route::get('/animal/{animal}/ranking', [SpeciesReportController::class, 'ranking'])->name('api.animal.ranking');
            Route::get('/animal/{animal}/predict', [SpeciesReportController::class, 'predictPerformance'])->name('api.animal.predict');
            Route::get('/animal/{animal}/comparable', [SpeciesReportController::class, 'comparableAnimals'])->name('api.animal.comparable');
            Route::get('/species/{species}/cost-analysis', [SpeciesReportController::class, 'costAnalysis'])->name('api.species.cost-analysis');
        });

        // Species Reports
        Route::prefix('species-reports')->group(function () {
            Route::get('/', [SpeciesReportController::class, 'index'])->name('species-reports.index');
            Route::get('/{species}', [SpeciesReportController::class, 'show'])->where('species', '[0-9]+')->name('species-reports.show');
        });

        // API Utilities
        Route::get('/api/animals/list', function () {
            return \App\Models\Animal::withoutTrashed()->orderBy('ear_number')->get(['id', 'uuid', 'ear_number', 'sex', 'status']);
        })->name('api.animals.list');

        Route::get('/api/corrals/list', function () {
            return \App\Models\Corral::where('is_active', true)->orderBy('name')->get(['id', 'name', 'capacity']);
        })->name('api.corrals.list');
    });
