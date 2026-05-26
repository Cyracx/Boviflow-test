<?php

namespace Database\Factories;

use App\Models\Alert;
use App\Models\Animal;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;



class AlertFactory extends Factory
{


    public function definition(): array
    {
        $alertTypes = ['health_checkup', 'upcoming_birth', 'vaccination', 'feed_shortage'];
        $selectedType = $this->faker->randomElement($alertTypes);

        $descriptions = [
            'health_checkup' => 'Animal requires medical checkup',
            'upcoming_birth' => 'Animal is due for delivery',
            'vaccination' => 'Vaccination pending',
            'feed_shortage' => 'Feed inventory low',
        ];

        return [
            'animal_id' => Animal::factory(),
            'user_id' => User::factory(),
            'type' => $selectedType,
            'title' => ucfirst(str_replace('_', ' ', $selectedType)),
            'description' => $descriptions[$selectedType] ?? 'Alert pending',
            'read' => $this->faker->boolean(30),
            'scheduled_at' => now(),
        ];
    }



    public function unread(): static
    {
        return $this->state(fn(array $attributes) => [
            'read' => false,
        ]);
    }



    public function read(): static
    {
        return $this->state(fn(array $attributes) => [
            'read' => true,
        ]);
    }
}
