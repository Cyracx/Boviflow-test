<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Carbon\Carbon;

class Animal extends Model
{
    protected $fillable = [
        'ear_number',
        'sex',
        'birth_date',
        'birth_weight',
        'weaning_weight',
        'one_year_weight',
        'current_weight',
        'current_weight_date',
        'status',
        'mating_date',
        'insemination_date',
        'calving_date'
    ];

    protected $appends = ['daily_weight_gain'];

    protected $casts = [
        'birth_date' => 'date',
        'current_weight_date' => 'date',
        'mating_date' => 'date',
        'insemination_date' => 'date',
        'calving_date' => 'date',
    ];

    public function healthRecords(): HasMany
    {
        return $this->hasMany(HealthRecord::class);
    }

    public function feedRecords(): HasMany
    {
        return $this->hasMany(FeedRecord::class);
    }

    public function reproductiveRecords(): HasMany
    {
        return $this->hasMany(ReproductiveRecord::class);
    }

    protected function dailyWeightGain(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->current_weight || !$this->birth_date) return 0;

                $endDate = $this->current_weight_date ? Carbon::parse($this->current_weight_date) : now();
                $ageInDays = Carbon::parse($this->birth_date)->diffInDays($endDate);

                if ($ageInDays === 0) return 0;

                $gain = ($this->current_weight - $this->birth_weight) / $ageInDays;

                return round($gain, 3);
            }
        );
    }

    protected function totalCost(): Attribute
    {
        return Attribute::make(
            get: function () {
                $healthCost = $this->health_records_sum_cost ?? $this->healthRecords()->sum('cost');
                $feedCost = $this->feed_records_sum_cost ?? $this->feedRecords()->sum('cost');
                return round($healthCost + $feedCost, 2);
            }
        );
    }
}