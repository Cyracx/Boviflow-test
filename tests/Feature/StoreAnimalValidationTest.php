<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\Species;
use Illuminate\Foundation\Testing\RefreshDatabase;

class StoreAnimalValidationTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\SpeciesSeeder::class);
        // Crear usuario autenticado con acceso confirmado
        $user = \App\Models\User::factory()->create([
            'role' => 'admin',
            'email_verified_at' => now(),
            'can_access' => true,
        ]);
        $this->actingAs($user);
    }

    public function test_create_animal_with_valid_bovine_weight()
    {
        $bovine = Species::where('name', 'bovine')->first();

        $response = $this->post('/animals', [
            'species_id' => $bovine->id,
            'ear_number' => 'B-001',
            'sex' => 'M',
            'birth_date' => now()->subMonths(6)->format('Y-m-d'),
            'birth_weight' => 50, // Válido para bovino (20-80)
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'species_id' => $bovine->id,
            'ear_number' => 'B-001',
            'birth_weight' => 50,
        ]);
    }

    public function test_create_animal_with_invalid_bovine_weight_too_low()
    {
        $bovine = Species::where('name', 'bovine')->first();

        $response = $this->post('/animals', [
            'species_id' => $bovine->id,
            'ear_number' => 'B-002',
            'sex' => 'M',
            'birth_date' => now()->subMonths(6)->format('Y-m-d'),
            'birth_weight' => 5, // Inválido para bovino (mínimo 20)
            'status' => 'active',
        ]);

        $response->assertSessionHasErrors('birth_weight');
    }

    public function test_create_animal_with_invalid_bovine_weight_too_high()
    {
        $bovine = Species::where('name', 'bovine')->first();

        $response = $this->post('/animals', [
            'species_id' => $bovine->id,
            'ear_number' => 'B-003',
            'sex' => 'M',
            'birth_date' => now()->subMonths(6)->format('Y-m-d'),
            'birth_weight' => 100, // Inválido para bovino (máximo 80)
            'status' => 'active',
        ]);

        $response->assertSessionHasErrors('birth_weight');
    }

    public function test_create_animal_with_valid_ovine_weight()
    {
        $ovine = Species::where('name', 'ovine')->first();

        $response = $this->post('/animals', [
            'species_id' => $ovine->id,
            'ear_number' => 'O-001',
            'sex' => 'F',
            'birth_date' => now()->subMonths(2)->format('Y-m-d'),
            'birth_weight' => 5, // Válido para ovino (2-8)
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'species_id' => $ovine->id,
            'birth_weight' => 5,
        ]);
    }

    public function test_create_animal_with_invalid_ovine_weight()
    {
        $ovine = Species::where('name', 'ovine')->first();

        $response = $this->post('/animals', [
            'species_id' => $ovine->id,
            'ear_number' => 'O-002',
            'sex' => 'F',
            'birth_date' => now()->subMonths(2)->format('Y-m-d'),
            'birth_weight' => 50, // Inválido para ovino (máximo 8)
            'status' => 'active',
        ]);

        $response->assertSessionHasErrors('birth_weight');
    }

    public function test_species_id_is_required()
    {
        $response = $this->post('/animals', [
            'ear_number' => 'TEST-001',
            'sex' => 'M',
            'birth_date' => now()->subMonths(6)->format('Y-m-d'),
            'birth_weight' => 50,
            'status' => 'active',
            // species_id falta
        ]);

        $response->assertSessionHasErrors('species_id');
    }

    public function test_species_id_must_exist()
    {
        $response = $this->post('/animals', [
            'species_id' => 999, // No existe
            'ear_number' => 'TEST-002',
            'sex' => 'M',
            'birth_date' => now()->subMonths(6)->format('Y-m-d'),
            'birth_weight' => 50,
            'status' => 'active',
        ]);

        $response->assertSessionHasErrors('species_id');
    }

    public function test_create_porcine_with_valid_weight()
    {
        $porcine = Species::where('name', 'porcine')->first();

        $response = $this->post('/animals', [
            'species_id' => $porcine->id,
            'ear_number' => 'P-001',
            'sex' => 'M',
            'birth_date' => now()->subMonths(1)->format('Y-m-d'),
            'birth_weight' => 1.5, // Válido para porcino (1-2)
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'species_id' => $porcine->id,
            'birth_weight' => 1.5,
        ]);
    }

    public function test_create_caprine_with_valid_weight()
    {
        $caprine = Species::where('name', 'caprine')->first();

        $response = $this->post('/animals', [
            'species_id' => $caprine->id,
            'ear_number' => 'C-001',
            'sex' => 'F',
            'birth_date' => now()->subMonths(2)->format('Y-m-d'),
            'birth_weight' => 3, // Válido para caprino (2-5)
            'status' => 'active',
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('animals', [
            'species_id' => $caprine->id,
            'birth_weight' => 3,
        ]);
    }
}
