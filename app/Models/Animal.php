<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Carbon\Carbon;

class Animal extends Model
{
    protected $fillable = [
        'ear_number', 'birth_date', 'birth_weight', 
        'weaning_weight', 'one_year_weight', 'current_weight', 'status'
    ];

    protected $appends = ['daily_weight_gain'];

    protected function dailyWeightGain(): Attribute
    {
        return Attribute::make(
            get: function () {
                if (!$this->current_weight || !$this->birth_date) return 0;
                
                $ageInDays = Carbon::parse($this->birth_date)->diffInDays(now());
                
                if ($ageInDays === 0) return 0;
                
                $gain = ($this->current_weight - $this->birth_weight) / $ageInDays;
                
                return round($gain, 3);
            }
        );
    }
}