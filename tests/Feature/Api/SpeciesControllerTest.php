<?php

namespace Tests\Feature\Api;

use Tests\TestCase;
use App\Models\Species;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class SpeciesControllerTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(\Database\Seeders\SpeciesSeeder::class);
    }

    protected function authenticateUser(): void
    {
        $this->actingAs(
            User::factory()->create([
                'email_verified_at' => now(),
                'can_access' => true,
            ])
        );
    }

    public function test_get_all_species()
    {
        $this->authenticateUser();
        $response = $this->getJson('/api/species');

        $response->assertStatus(200)
            ->assertJsonCount(4)
            ->assertJsonStructure([
                '*' => [
                    'id',
                    'name',
                    'display_name',
                    'scientific_name',
                    'description',
                    'parameters' => [
                        'birth_weight_min',
                        'birth_weight_max',
                        'gestation_days_min',
                        'gestation_days_avg',
                        'gestation_days_max',
                        'supports_milking',
                    ]
                ]
            ]);
    }

    public function test_get_specific_species()
    {
        $this->authenticateUser();
        $species = Species::first();

        $response = $this->getJson("/api/species/{$species->id}");

        $response->assertStatus(200)
            ->assertJsonStructure([
                'id',
                'name',
                'display_name',
                'scientific_name',
                'description',
                'active',
                'parameters' => [
                    'birth_weight_min',
                    'birth_weight_max',
                ]
            ])
            ->assertJson([
                'id' => $species->id,
                'name' => $species->name,
            ]);
    }

    public function test_get_species_selector_list()
    {
        $this->authenticateUser();
        $response = $this->getJson('/api/species/selector/list');

        $response->assertStatus(200)
            ->assertJsonCount(4)
            ->assertJsonStructure([
                '*' => ['id', 'name', 'display_name']
            ]);

        // Verify that parameters are NOT included in the selector list
        $data = $response->json();
        foreach ($data as $species) {
            $this->assertArrayNotHasKey('parameters', $species);
        }
    }

    public function test_species_has_parameters()
    {
        $bovine = Species::where('name', 'bovine')->first();

        $this->assertNotNull($bovine->parameters);
        $this->assertEquals(20, $bovine->parameters->birth_weight_min);
        $this->assertEquals(80, $bovine->parameters->birth_weight_max);
        $this->assertTrue($bovine->parameters->supports_milking);
    }

    public function test_only_active_species_returned()
    {
        $this->authenticateUser();
        // Desactivar una especie
        $species = Species::first();
        $species->update(['active' => false]);

        $response = $this->getJson('/api/species');

        $response->assertJsonCount(3);
        $ids = collect($response->json())->pluck('id')->toArray();
        $this->assertNotContains($species->id, $ids);
    }
}
