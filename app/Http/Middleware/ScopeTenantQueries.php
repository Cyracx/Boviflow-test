<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use App\Models\Animal;
use App\Models\Corral;
use App\Models\FeedRecord;
use App\Models\HealthRecord;
use App\Models\MilkRecord;
use App\Models\ReproductiveRecord;
use App\Models\AnimalPenMovement;
use App\Models\FoodInventory;
use App\Models\MedicineInventory;
use App\Models\InventoryMovement;
use App\Models\Alert;

class ScopeTenantQueries
{


    protected $scopedModels = [
        Animal::class,
        Corral::class,
        FeedRecord::class,
        HealthRecord::class,
        MilkRecord::class,
        ReproductiveRecord::class,
        AnimalPenMovement::class,
        FoodInventory::class,
        MedicineInventory::class,
        InventoryMovement::class,
        Alert::class,
    ];



    public function handle(Request $request, Closure $next): Response
    {
        $farmId = session('farm_id');


        if ($farmId) {

            foreach ($this->scopedModels as $modelClass) {
                $modelClass::addGlobalScope('farm', function ($query) use ($farmId) {
                    return $query->where('farm_id', $farmId);
                });
            }
        }

        return $next($request);
    }
}
