<?php

namespace Database\Seeders;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\AnimalPenMovement;
use App\Services\PenManagementService;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class AnimalPenMovementSeeder extends Seeder
{


    public function run(): void
    {
        $penService = app(PenManagementService::class);


        $animals = Animal::where('status', 'active')->limit(30)->get();
        $corrals = Corral::where('is_active', true)->get();

        if ($animals->isEmpty() || $corrals->isEmpty()) {
            $this->command->info('No active animals or corrals found. Skipping AnimalPenMovement seeding.');
            return;
        }


        foreach ($animals as $animal) {

            $existingMovements = AnimalPenMovement::where('animal_id', $animal->id)->count();

            if ($existingMovements === 0) {

                AnimalPenMovement::factory()
                    ->past()
                    ->count(rand(1, 3))
                    ->create([
                        'animal_id' => $animal->id,
                        'corral_id' => $corrals->random()->id,
                    ]);
            }


            if ($animal->current_corral_id === null) {
                try {
                    $corral = $corrals->random();
                    $penService->moveAnimal($animal, $corral->id, 'transfer', 'Seeding movement');
                } catch (\Exception $e) {

                    try {
                        $availableCorrals = $corrals->filter(function ($c) {
                            return $c->getAvailableCapacityAttribute() > 0;
                        });

                        if ($availableCorrals->isNotEmpty()) {
                            $corral = $availableCorrals->random();
                            $penService->moveAnimal($animal, $corral->id, 'transfer', 'Seeding movement');
                        }
                    } catch (\Exception $e2) {

                        $this->command->warn("Could not assign animal {$animal->ear_number} to any corral - all full");
                        continue;
                    }
                }
            }
        }

        $this->command->info('AnimalPenMovement seeding completed successfully.');
    }
}
