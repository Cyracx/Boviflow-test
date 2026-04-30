<?php

use Tests\TestCase;
use App\Models\User;

it('can login with valid credentials', function () {
    $user = User::factory()->create([
        'email' => 'test@farm.local',
        'password' => bcrypt('password'),
    ]);

    $response = $this->post('/login', [
        'email' => 'test@farm.local',
        'password' => 'password',
    ]);

    $this->assertAuthenticatedAs($user);
});

it('cannot login with invalid password', function () {
    User::factory()->create([
        'email' => 'test@farm.local',
        'password' => bcrypt('password'),
    ]);

    $response = $this->post('/login', [
        'email' => 'test@farm.local',
        'password' => 'wrong-password',
    ]);

    $this->assertGuest();
});

it('can logout', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->post('/logout');

    $this->assertGuest();
});

it('requires authentication to access dashboard', function () {
    $response = $this->get('/dashboard');

    $response->assertRedirect('/login');
});

it('can access dashboard when authenticated', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/dashboard');

    $response->assertStatus(200);
});
