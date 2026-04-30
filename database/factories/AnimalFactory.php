<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Animal>
 */
class AnimalFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $birthDate = $this->faker->dateTimeBetween('-3 years', 'now');
        $birthWeight = $this->faker->randomFloat(2, 30, 60);
        $weaningWeight = $this->faker->randomFloat(2, 60, 150);
        $oneYearWeight = $this->faker->randomFloat(2, 150, 400);
        $currentWeight = $this->faker->randomFloat(2, 200, 600);
        $isBreedingAnimal = $this->faker->boolean(40);

        return [
            'ear_number' => 'ART' . $this->faker->unique()->numberBetween(1000, 9999),
            'sex' => $this->faker->randomElement(['M', 'F']),
            'birth_date' => $birthDate,
            'birth_weight' => $birthWeight,
            'weaning_weight' => $weaningWeight,
            'one_year_weight' => $oneYearWeight,
            'current_weight' => $currentWeight,
            'current_weight_date' => now(),
            'mating_date' => $isBreedingAnimal ? $this->faker->dateTimeThisYear() : null,
            'insemination_date' => $isBreedingAnimal ? $this->faker->dateTimeThisYear() : null,
            'calving_date' => $isBreedingAnimal ? $this->faker->dateTimeBetween('now', '+1 year') : null,
            'status' => $this->faker->randomElement(['active', 'active', 'active', 'sold', 'deceased']),
        ];
    }

    /**
     * Indicate the animal is active.
     */
    public function active(): static
    {
        return $this->state(fn(array $attributes) => [
            'status' => 'active',
        ]);
    }

    /**
     * Indicate the animal is sold.
     */
    public function sold(): static
    {
        return $this->state(fn(array $attributes) => [
            'status' => 'sold',
        ]);
    }

    /**
     * Indicate the animal is deceased.
     */
    public function deceased(): static
    {
        return $this->state(fn(array $attributes) => [
            'status' => 'deceased',
        ]);
    }
}
