<?php

namespace App\Traits;

use App\Helpers\NumberFormatter;



trait FormattedNumbers
{


    public function formatWeight(float|int|null $value, int $decimals = 1): string
    {
        return NumberFormatter::weight($value, $decimals);
    }



    public function formatCurrency(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::currency($value, $decimals);
    }



    public function formatDailyGain(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::dailyGain($value, $decimals);
    }



    public function formatDays(int|null $value): string
    {
        return NumberFormatter::days($value);
    }



    public function formatPercentage(float|int|null $value, int $decimals = 0): string
    {
        return NumberFormatter::percentage($value, $decimals);
    }



    public function formatCostPerKg(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::costPerKg($value, $decimals);
    }



    public function formatScore(float|int|null $value, int $decimals = 0, bool $outOfHundred = false): string
    {
        return NumberFormatter::score($value, $decimals, $outOfHundred);
    }



    public function formatAnimalCount(int|null $value): string
    {
        return NumberFormatter::animalCount($value);
    }



    public function formatCapacity(int|null $value): string
    {
        return NumberFormatter::capacity($value);
    }
}
