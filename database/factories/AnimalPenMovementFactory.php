<?php

namespace Database\Factories;

use App\Models\Animal;
use App\Models\Corral;
use App\Models\AnimalPenMovement;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\AnimalPenMovement>
 */
class AnimalPenMovementFactory extends Factory
{
    protected $model = AnimalPenMovement::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $reasons = ['birth', 'transfer', 'breeding', 'treatment', 'weaning', 'other'];
        $entryDate = $this->faker->dateTimeBetween('-6 months', 'now');

        return [
            'animal_id' => Animal::inRandomOrder()->first()?->id ?? Animal::factory(),
            'corral_id' => Corral::inRandomOrder()->first()?->id ?? Corral::factory(),
            'entry_date' => $entryDate,
            'exit_date' => $this->faker->optional(0.6)->dateTimeInInterval($entryDate, '+90 days'),
            'reason' => $this->faker->randomElement($reasons),
            'notes' => $this->faker->optional(0.3)->sentence(),
        ];
    }

    /**
     * Create a current (active) movement
     */
    public function current(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'entry_date' => $this->faker->dateTimeBetween('-30 days', 'now'),
                'exit_date' => null,
            ];
        });
    }

    /**
     * Create a past movement
     */
    public function past(): static
    {
        return $this->state(function (array $attributes) {
            $entryDate = $this->faker->dateTimeBetween('-1 year', '-30 days');
            return [
                'entry_date' => $entryDate,
                'exit_date' => $this->faker->dateTimeBetween($entryDate, 'now'),
            ];
        });
    }
}
