<?php

namespace App\Helpers;



class NumberFormatter
{


    public static function format(
        float|int|string|null $value,
        int $decimals = 0,
        string $locale = 'es_ES'
    ): string {
        if ($value === null || $value === '') {
            return '0';
        }

        $number = is_string($value) ? (float)$value : $value;

        return number_format($number, $decimals, ',', '.');
    }



    public static function weight(float|int|string|null $value, int $decimals = 1): string
    {
        return self::format($value, $decimals) . ' kg';
    }



    public static function currency(float|int|string|null $value, int $decimals = 2, string $symbol = '$'): string
    {
        return $symbol . self::format($value, $decimals);
    }



    public static function feedQuantity(float|int|string|null $value, int $decimals = 2): string
    {
        return self::format($value, $decimals) . ' kg';
    }



    public static function dailyGain(float|int|string|null $value, int $decimals = 2): string
    {
        return self::format($value, $decimals) . ' kg/día';
    }



    public static function days(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' días';
    }



    public static function percentage(float|int|string|null $value, int $decimals = 0): string
    {
        return self::format($value, $decimals) . '%';
    }



    public static function costPerKg(float|int|string|null $value, int $decimals = 2): string
    {
        return '$' . self::format($value, $decimals) . '/kg';
    }



    public static function score(float|int|string|null $value, int $decimals = 0, bool $outOfHundred = false): string
    {
        $suffix = $outOfHundred ? '/100' : 'pts';
        return self::format($value, $decimals) . ' ' . $suffix;
    }



    public static function animalCount(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' animales';
    }



    public static function capacity(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' espacios';
    }



    public static function timeInPen(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' días';
    }



    public static function age(string $value): string
    {

        return $value;
    }



    public static function toArray(
        float|int|string|null $value,
        string $unit,
        int $decimals = 2
    ): array {
        return [
            'value' => self::format($value, $decimals),
            'unit' => $unit,
            'full' => self::format($value, $decimals) . ' ' . $unit,
        ];
    }



    public static function tableValue(
        float|int|string|null $value,
        string $type = 'number',
        int $decimals = 0
    ): string {
        return match ($type) {
            'weight' => self::weight($value, $decimals),
            'currency' => self::currency($value, $decimals),
            'percentage' => self::percentage($value, $decimals),
            'days' => self::days($value),
            'kg_per_day' => self::dailyGain($value, $decimals),
            'cost_per_kg' => self::costPerKg($value, $decimals),
            'animals' => self::animalCount($value),
            'capacity' => self::capacity($value),
            'score' => self::score($value, $decimals),
            default => self::format($value, $decimals),
        };
    }
}
