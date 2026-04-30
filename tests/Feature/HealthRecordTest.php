<?php

use Tests\TestCase;
use App\Models\Animal;
use App\Models\HealthRecord;
use App\Models\User;

it('can create a health record for an animal', function () {
    $user = User::factory()->admin()->create();
    $animal = Animal::factory()->create();

    $response = $this->actingAs($user)->post("/animals/{$animal->id}/health-records", [
        'type' => 'vaccine',
        'record_date' => now()->format('Y-m-d'),
        'medication_name' => 'Rabies',
        'cost' => 45.50,
    ]);

    expect(HealthRecord::where('animal_id', $animal->id)->exists())->toBeTrue();
});

it('validates required fields for health record', function () {
    $admin = User::factory()->admin()->create();
    $animal = Animal::factory()->create();

    $response = $this->actingAs($admin)->post("/animals/{$animal->id}/health-records", [
        'type' => 'vaccine',
    ]);

    $response->assertSessionHasErrors(['record_date', 'medication_name', 'cost']);
});

it('can list health records', function () {
    $admin = User::factory()->admin()->create();
    HealthRecord::factory()->count(5)->create();

    $response = $this->actingAs($admin)->get('/health-records');

    $response->assertSuccessful();
});

it('correctly calculates daily weight gain for animal', function () {
    $animal = Animal::factory()->create([
        'birth_date' => now()->subDays(100),
        'birth_weight' => 40.0,
        'current_weight' => 80.0,
        'current_weight_date' => now(),
    ]);

    $dailyGain = $animal->append('daily_weight_gain')->daily_weight_gain;

    expect($dailyGain)->toBeGreaterThan(0);
});
