<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;

// Modelos
use App\Models\FoodInventory;
use App\Models\MedicineInventory;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\Animal;
use App\Models\Farm;

// Policies
use App\Policies\FoodInventoryPolicy;
use App\Policies\MedicineInventoryPolicy;
use App\Policies\HealthRecordPolicy;
use App\Policies\FeedRecordPolicy;
use App\Policies\AnimalPolicy;
use App\Policies\FarmPolicy;

class AuthServiceProvider extends ServiceProvider
{
    /**
     * The model to policy mappings for the application.
     *
     * @var array<class-string, class-string>
     */
    protected $policies = [
        FoodInventory::class => FoodInventoryPolicy::class,
        MedicineInventory::class => MedicineInventoryPolicy::class,
        HealthRecord::class => HealthRecordPolicy::class,
        FeedRecord::class => FeedRecordPolicy::class,
        Animal::class => AnimalPolicy::class,
        Farm::class => FarmPolicy::class,
    ];

    /**
     * Register any authentication / authorization services.
     */
    public function boot(): void
    {
        // Definir Gates si es necesario
        Gate::define('manage-inventory', function ($user) {
            return $user->role !== 'guest';
        });

        Gate::define('manage-medicine', function ($user) {
            return in_array($user->role, ['admin', 'veterinarian', 'user']);
        });

        Gate::define('view-reports', function ($user) {
            return true;
        });
    }
}
