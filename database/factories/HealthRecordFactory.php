<?php

namespace Database\Factories;

use App\Models\Animal;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\HealthRecord>
 */
class HealthRecordFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $recordTypes = ['vaccine', 'dewormer', 'vitamin', 'treatment'];
        $medications = [
            'vaccine' => ['Rabies', 'Brucellosis', 'IBR', 'BVD', 'Tetanus'],
            'dewormer' => ['Ivermectin', 'Fenbendazole', 'Morantel'],
            'vitamin' => ['Vitamin A', 'Vitamin D', 'Minerals Complex', 'Iron Supplement'],
            'treatment' => ['Antibiotics', 'Anti-inflammatory', 'Antifungal'],
        ];

        $type = $this->faker->randomElement($recordTypes);
        $medicationList = $medications[$type] ?? $medications['vaccine'];

        return [
            'animal_id' => Animal::factory(),
            'type' => $type,
            'record_date' => $this->faker->dateTimeThisYear(),
            'medication_name' => $this->faker->randomElement($medicationList),
            'next_dose_date' => $type === 'vaccine' ? $this->faker->dateTimeBetween('+1 day', '+1 month') : null,
            'notes' => $this->faker->sentence(5),
            'cost' => $this->faker->randomFloat(2, 15, 250),
        ];
    }

    /**
     * Indicate the health record is a checkup.
     */
    public function checkup(): static
    {
        return $this->state(fn(array $attributes) => [
            'type' => 'checkup',
        ]);
    }

    /**
     * Indicate the health record is a vaccination.
     */
    public function vaccination(): static
    {
        return $this->state(fn(array $attributes) => [
            'type' => 'vaccination',
            'next_dose_date' => $this->faker->dateTimeBetween('+1 day', '+1 month'),
        ]);
    }
}
