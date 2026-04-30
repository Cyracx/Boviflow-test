<?php

namespace Database\Factories;

use App\Models\Corral;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Corral>
 */
class CorralFactory extends Factory
{
    protected $model = Corral::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $types = ['breeding', 'grazing', 'quarantine', 'hospital', 'weaning', 'fattening'];
        $type = $this->faker->randomElement($types);

        $names = [
            'breeding' => ['Reproducción Norte', 'Reproducción Sur', 'Reproducción Este', 'Reproducción Oeste'],
            'grazing' => ['Pastoreo A', 'Pastoreo B', 'Pastoreo C', 'Pastoreo D', 'Pastoreo E'],
            'quarantine' => ['Cuarentena 1', 'Cuarentena 2', 'Cuarentena 3'],
            'hospital' => ['Hospital Veterinario', 'Aislamiento'],
            'weaning' => ['Destete Jóvenes', 'Destete Mayores'],
            'fattening' => ['Engorde A', 'Engorde B', 'Engorde C'],
        ];

        $locations = [
            'Galpón Norte',
            'Galpón Sur',
            'Galpón Este',
            'Galpón Oeste',
            'Potrero Norte',
            'Potrero Sur',
            'Campo Lejano',
            'Establo Principal',
        ];

        return [
            'name' => $this->faker->randomElement($names[$type] ?? ['Corral ' . $this->faker->unique()->word()]),
            'location' => $this->faker->randomElement($locations),
            'description' => $this->faker->optional()->sentence(),
            'capacity' => $this->faker->numberBetween(10, 100),
            'type' => $type,
            'is_active' => $this->faker->boolean(90),
        ];
    }
}
