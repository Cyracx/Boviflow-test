<?php

use App\Models\Alert;
use App\Models\Animal;
use App\Models\User;

it('calculates daily weight gain correctly', function () {
    $animal = Animal::factory()->create([
        'birth_date' => now()->subDays(100)->format('Y-m-d'),
        'birth_weight' => 40.0,
        'current_weight' => 80.0,
        'current_weight_date' => now()->format('Y-m-d'),
    ]);

    $dailyGain = $animal->append('daily_weight_gain')->daily_weight_gain;

    expect($dailyGain)->toBeGreaterThan(0.0)
        ->toBeGreaterThanOrEqual(0.39)
        ->toBeLessThanOrEqual(0.41);
});

it('returns zero daily gain if current weight not set', function () {
    $animal = Animal::factory()->create([
        'birth_date' => now()->subDays(50),
        'birth_weight' => 45.0,
        'current_weight' => null,
    ]);

    $dailyGain = $animal->append('daily_weight_gain')->daily_weight_gain;

    expect($dailyGain)->toBe(0);
});

it('checks if user is online correctly', function () {
    $user = User::factory()->create();

    expect($user->isOnline())->toBeFalse();

    $user->updateActivity();

    expect($user->isOnline())->toBeTrue();
});

it('retrieves unread alerts correctly', function () {
    $user = User::factory()->create();
    $animal = Animal::factory()->create();

    Alert::factory()->count(3)->create([
        'animal_id' => $animal->id,
        'user_id' => $user->id,
        'read' => false,
    ]);

    $unreadAlerts = Alert::unreadForUser($user->id)->get();

    expect($unreadAlerts->count())->toBe(3);
    expect($unreadAlerts->every(fn($alert) => !$alert->read))->toBeTrue();
});
