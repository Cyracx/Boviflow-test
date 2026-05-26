<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Species;
use App\Models\Animal;
use Illuminate\Foundation\Testing\RefreshDatabase;

class UpdateAnimalValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\SpeciesSeeder::class);
        $user = \App\Models\User::factory()->create([
            'role' => 'admin',
            'email_verified_at' => now(),
            'can_access' => true,
        ]);
        $this->actingAs($user);
    }

    public function test_update_animal_with_valid_weight()
    {
        $bovine = Species::where('name', 'bovine')->first();
        $animal = Animal::factory()->create([
            'species_id' => $bovine->id,
            'birth_weight' => 50,
        ]);

        $response = $this->put("/animals/{$animal->id}", [
            'species_id' => $bovine->id,
            'ear_number' => $animal->ear_number,
            'sex' => $animal->sex,
            'birth_date' => $animal->birth_date->format('Y-m-d'),
            'birth_weight' => 60,
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'id' => $animal->id,
            'birth_weight' => 60,
        ]);
    }

    public function test_update_animal_with_invalid_weight()
    {
        $bovine = Species::where('name', 'bovine')->first();
        $animal = Animal::factory()->create([
            'species_id' => $bovine->id,
            'birth_weight' => 50,
        ]);

        $response = $this->put("/animals/{$animal->id}", [
            'species_id' => $bovine->id,
            'ear_number' => $animal->ear_number,
            'sex' => $animal->sex,
            'birth_date' => $animal->birth_date->format('Y-m-d'),
            'birth_weight' => 100,
            'status' => 'active',
        ]);

        $response->assertSessionHasErrors('birth_weight');
        $this->assertDatabaseHas('animals', [
            'id' => $animal->id,
            'birth_weight' => 50,
        ]);
    }

    public function test_cannot_change_species_on_update()
    {
        $bovine = Species::where('name', 'bovine')->first();
        $ovine = Species::where('name', 'ovine')->first();

        $animal = Animal::factory()->create([
            'species_id' => $bovine->id,
            'birth_weight' => 50,
        ]);


        $response = $this->put("/animals/{$animal->id}", [
            'species_id' => $ovine->id,
            'ear_number' => $animal->ear_number,
            'sex' => $animal->sex,
            'birth_date' => $animal->birth_date->format('Y-m-d'),
            'birth_weight' => 50,
            'status' => 'active',
        ]);



        $this->assertDatabaseHas('animals', [
            'id' => $animal->id,
            'species_id' => $bovine->id,
        ]);
    }

    public function test_update_weaning_weight_when_applicable()
    {
        $bovine = Species::where('name', 'bovine')->first();
        $animal = Animal::factory()->create([
            'species_id' => $bovine->id,
            'weaning_weight' => null,
        ]);

        $response = $this->put("/animals/{$animal->id}", [
            'species_id' => $bovine->id,
            'ear_number' => $animal->ear_number,
            'sex' => $animal->sex,
            'birth_date' => $animal->birth_date->format('Y-m-d'),
            'birth_weight' => $animal->birth_weight,
            'weaning_weight' => 150,
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'id' => $animal->id,
            'weaning_weight' => 150,
        ]);
    }
}
