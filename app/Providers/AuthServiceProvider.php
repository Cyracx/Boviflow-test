<?php

namespace App\Providers;

use Illuminate\Foundation\Support\Providers\AuthServiceProvider as ServiceProvider;
use Illuminate\Support\Facades\Gate;


use App\Models\FoodInventory;
use App\Models\MedicineInventory;
use App\Models\HealthRecord;
use App\Models\FeedRecord;
use App\Models\Animal;
use App\Models\Farm;


use App\Policies\FoodInventoryPolicy;
use App\Policies\MedicineInventoryPolicy;
use App\Policies\HealthRecordPolicy;
use App\Policies\FeedRecordPolicy;
use App\Policies\AnimalPolicy;
use App\Policies\FarmPolicy;

class AuthServiceProvider extends ServiceProvider
{


    protected $policies = [
        FoodInventory::class => FoodInventoryPolicy::class,
        MedicineInventory::class => MedicineInventoryPolicy::class,
        HealthRecord::class => HealthRecordPolicy::class,
        FeedRecord::class => FeedRecordPolicy::class,
        Animal::class => AnimalPolicy::class,
        Farm::class => FarmPolicy::class,
    ];



    public function boot(): void
    {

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
