<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Species extends Model
{
    protected $table = 'species';

    protected $fillable = [
        'name',
        'display_name',
        'description',
        'active',
        'sort_order',
    ];

    protected $casts = [
        'active' => 'boolean',
    ];





    public function parameters(): HasOne
    {
        return $this->hasOne(SpeciesParameter::class, 'species_id');
    }



    public function animals(): HasMany
    {
        return $this->hasMany(Animal::class, 'species_id');
    }





    public function scopeActive($query)
    {
        return $query->where('active', true)->orderBy('sort_order');
    }





    public function getParameters(): ?SpeciesParameter
    {
        return $this->parameters;
    }



    public function supportsMilking(): bool
    {
        return $this->parameters?->supports_milking ?? false;
    }



    public function supportsWool(): bool
    {
        return $this->parameters?->supports_wool ?? false;
    }



    public function supportsReproduction(): bool
    {
        return $this->parameters?->supports_reproduction ?? true;
    }



    public function getGestationDaysAvg(): int
    {
        return $this->parameters?->gestation_days_avg ?? 283;
    }



    public function getGestationDaysMax(): int
    {
        return $this->parameters?->gestation_days_max ?? 310;
    }



    public function getDailyWeightGainRange(): array
    {
        $params = $this->parameters;
        return [
            'min' => $params?->daily_weight_gain_min ?? 0.3,
            'max' => $params?->daily_weight_gain_max ?? 1.5,
        ];
    }



    public function getBirthWeightRange(): array
    {
        $params = $this->parameters;
        return [
            'min' => $params?->birth_weight_min ?? 1.0,
            'max' => $params?->birth_weight_max ?? 999.99,
        ];
    }



    public function getWeaningAgeRange(): array
    {
        $params = $this->parameters;
        return [
            'min' => $params?->weaning_age_min ?? 60,
            'max' => $params?->weaning_age_max ?? 365,
        ];
    }



    public function isValidBirthWeight(float $weight): bool
    {
        $range = $this->getBirthWeightRange();
        return $weight >= $range['min'] && $weight <= $range['max'];
    }



    public function isNormalDailyWeightGain(float $gain): bool
    {
        $range = $this->getDailyWeightGainRange();
        return $gain >= $range['min'] && $gain <= $range['max'];
    }
}
