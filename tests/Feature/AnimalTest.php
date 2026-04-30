<?php

use Tests\TestCase;
use App\Models\Animal;
use App\Models\User;

it('can create an animal', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post('/animals', [
        'ear_number' => 'TEST-001',
        'sex' => 'M',
        'birth_date' => '2023-01-15',
        'birth_weight' => 45.5,
        'status' => 'active',
    ]);

    expect(Animal::where('ear_number', 'TEST-001')->exists())->toBeTrue();
    $response->assertRedirect();
});

it('validates required fields when creating animal', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post('/animals', [
        'ear_number' => 'TEST-002',
    ]);

    $response->assertSessionHasErrors(['sex', 'birth_date', 'birth_weight', 'status']);
});

it('prevents duplicate ear numbers', function () {
    $admin = User::factory()->admin()->create();
    Animal::factory()->create(['ear_number' => 'UNIQUE-001']);

    $response = $this->actingAs($admin)->post('/animals', [
        'ear_number' => 'UNIQUE-001',
        'sex' => 'F',
        'birth_date' => '2023-06-20',
        'birth_weight' => 42.0,
        'status' => 'active',
    ]);

    $response->assertSessionHasErrors('ear_number');
});

it('can view animal details', function () {
    $admin = User::factory()->admin()->create();
    $animal = Animal::factory()->create();

    $response = $this->actingAs($admin)->get("/animals/{$animal->id}");

    $response->assertSuccessful();
});

it('can export animals as CSV', function () {
    $admin = User::factory()->admin()->create();
    Animal::factory()->count(5)->create();

    $response = $this->actingAs($admin)->get('/animals/export');

    $response->assertStatus(200);
    expect($response->headers->get('Content-Type'))->toContain('text/csv');
});

it('validates calving_date is in future when provided', function () {
    $admin = User::factory()->admin()->create();

    $response = $this->actingAs($admin)->post('/animals', [
        'ear_number' => 'FUTURE-001',
        'sex' => 'F',
        'birth_date' => '2022-01-01',
        'birth_weight' => 50.0,
        'calving_date' => now()->subDays(5)->format('Y-m-d'),
        'status' => 'active',
    ]);

    $response->assertSessionHasErrors('calving_date');
});
