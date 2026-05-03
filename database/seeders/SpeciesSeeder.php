<?php

namespace Database\Seeders;

use App\Models\Species;
use App\Models\SpeciesParameter;
use Illuminate\Database\Seeder;

class SpeciesSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // BOVINO - Ganado vacuno
        $bovine = Species::updateOrCreate(
            ['name' => 'bovine'],
            [
                'display_name' => 'Bovino',
                'description' => 'Ganado vacuno (vacas, toros, novillos)',
                'active' => true,
                'sort_order' => 1,
            ]
        );

        SpeciesParameter::updateOrCreate(
            ['species_id' => $bovine->id],
            [
                'birth_weight_min' => 20.0,
                'birth_weight_max' => 80.0,
                'weaning_weight_min' => 80.0,
                'weaning_weight_max' => 350.0,
                'one_year_weight_min' => 200.0,
                'one_year_weight_max' => 550.0,
                'weaning_age_min' => 180,
                'weaning_age_max' => 250,
                'gestation_days_min' => 270,
                'gestation_days_avg' => 283,
                'gestation_days_max' => 310,
                'sexual_maturity_days_min' => 450,
                'sexual_maturity_days_max' => 900,
                'daily_weight_gain_min' => 0.6,
                'daily_weight_gain_max' => 1.5,
                'supports_milking' => true,
                'supports_wool' => false,
                'supports_reproduction' => true,
            ]
        );

        // OVINO - Ovejas
        $ovine = Species::updateOrCreate(
            ['name' => 'ovine'],
            [
                'display_name' => 'Oveja',
                'description' => 'Ganado ovino (ovejas, corderos, carneros)',
                'active' => true,
                'sort_order' => 2,
            ]
        );

        SpeciesParameter::updateOrCreate(
            ['species_id' => $ovine->id],
            [
                'birth_weight_min' => 2.0,
                'birth_weight_max' => 8.0,
                'weaning_weight_min' => 10.0,
                'weaning_weight_max' => 35.0,
                'one_year_weight_min' => 30.0,
                'one_year_weight_max' => 70.0,
                'weaning_age_min' => 60,
                'weaning_age_max' => 120,
                'gestation_days_min' => 140,
                'gestation_days_avg' => 150,
                'gestation_days_max' => 160,
                'sexual_maturity_days_min' => 120,
                'sexual_maturity_days_max' => 250,
                'daily_weight_gain_min' => 0.15,
                'daily_weight_gain_max' => 0.35,
                'supports_milking' => true,
                'supports_wool' => true,
                'supports_reproduction' => true,
            ]
        );

        // CAPRINO - Cabras
        $caprine = Species::updateOrCreate(
            ['name' => 'caprine'],
            [
                'display_name' => 'Cabra',
                'description' => 'Ganado caprino (cabras, chivos, cabritos)',
                'active' => true,
                'sort_order' => 3,
            ]
        );

        SpeciesParameter::updateOrCreate(
            ['species_id' => $caprine->id],
            [
                'birth_weight_min' => 1.5,
                'birth_weight_max' => 5.0,
                'weaning_weight_min' => 8.0,
                'weaning_weight_max' => 30.0,
                'one_year_weight_min' => 25.0,
                'one_year_weight_max' => 60.0,
                'weaning_age_min' => 60,
                'weaning_age_max' => 150,
                'gestation_days_min' => 145,
                'gestation_days_avg' => 155,
                'gestation_days_max' => 160,
                'sexual_maturity_days_min' => 90,
                'sexual_maturity_days_max' => 200,
                'daily_weight_gain_min' => 0.12,
                'daily_weight_gain_max' => 0.30,
                'supports_milking' => true,
                'supports_wool' => false,
                'supports_reproduction' => true,
            ]
        );

        // PORCINO - Cerdos
        $porcine = Species::updateOrCreate(
            ['name' => 'porcine'],
            [
                'display_name' => 'Cerdo',
                'description' => 'Ganado porcino (cerdos, lechones, marranos)',
                'active' => true,
                'sort_order' => 4,
            ]
        );

        SpeciesParameter::updateOrCreate(
            ['species_id' => $porcine->id],
            [
                'birth_weight_min' => 0.8,
                'birth_weight_max' => 2.5,
                'weaning_weight_min' => 5.0,
                'weaning_weight_max' => 15.0,
                'one_year_weight_min' => 80.0,
                'one_year_weight_max' => 200.0,
                'weaning_age_min' => 21,
                'weaning_age_max' => 56,
                'gestation_days_min' => 114,
                'gestation_days_avg' => 117,
                'gestation_days_max' => 120,
                'sexual_maturity_days_min' => 150,
                'sexual_maturity_days_max' => 300,
                'daily_weight_gain_min' => 0.5,
                'daily_weight_gain_max' => 1.2,
                'supports_milking' => false,
                'supports_wool' => false,
                'supports_reproduction' => true,
            ]
        );
    }
}
