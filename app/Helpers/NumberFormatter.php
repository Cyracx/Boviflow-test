<?php

namespace App\Helpers;

/**
 * Formateador centralizado de números para el sistema
 * Usa comas como separador de miles según estándar español
 */
class NumberFormatter
{
    /**
     * Formatea un número con comas como separador de miles
     * Ejemplo: 1500.50 → "1.500,50" (español)
     */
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

    /**
     * Formatea peso en kilogramos
     * Ejemplo: 150.5 → "150,5 kg"
     */
    public static function weight(float|int|string|null $value, int $decimals = 1): string
    {
        return self::format($value, $decimals) . ' kg';
    }

    /**
     * Formatea costo/precio
     * Ejemplo: 1500 → "$1.500,00"
     */
    public static function currency(float|int|string|null $value, int $decimals = 2, string $symbol = '$'): string
    {
        return $symbol . self::format($value, $decimals);
    }

    /**
     * Formatea cantidad de alimento
     * Ejemplo: 50.25 → "50,25 kg"
     */
    public static function feedQuantity(float|int|string|null $value, int $decimals = 2): string
    {
        return self::format($value, $decimals) . ' kg';
    }

    /**
     * Formatea ganancia de peso diaria
     * Ejemplo: 0.5 → "0,5 kg/día"
     */
    public static function dailyGain(float|int|string|null $value, int $decimals = 2): string
    {
        return self::format($value, $decimals) . ' kg/día';
    }

    /**
     * Formatea días
     * Ejemplo: 150 → "150 días"
     */
    public static function days(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' días';
    }

    /**
     * Formatea porcentaje
     * Ejemplo: 75.5 → "75,5%"
     */
    public static function percentage(float|int|string|null $value, int $decimals = 0): string
    {
        return self::format($value, $decimals) . '%';
    }

    /**
     * Formatea costo por kilogramo
     * Ejemplo: 25.5 → "$25,50/kg"
     */
    public static function costPerKg(float|int|string|null $value, int $decimals = 2): string
    {
        return '$' . self::format($value, $decimals) . '/kg';
    }

    /**
     * Formatea score (0-100)
     * Ejemplo: 85 → "85 pts" o "85/100"
     */
    public static function score(float|int|string|null $value, int $decimals = 0, bool $outOfHundred = false): string
    {
        $suffix = $outOfHundred ? '/100' : 'pts';
        return self::format($value, $decimals) . ' ' . $suffix;
    }

    /**
     * Formatea capacidad/cantidad de animales
     * Ejemplo: 50 → "50 animales"
     */
    public static function animalCount(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' animales';
    }

    /**
     * Formatea capacidad de corral
     * Ejemplo: 80 → "80 espacios"
     */
    public static function capacity(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' espacios';
    }

    /**
     * Formatea tiempo en corral
     * Ejemplo: 30 → "30 días en corral"
     */
    public static function timeInPen(int|string|null $value): string
    {
        $number = is_string($value) ? (int)$value : $value;
        return self::format($number, 0) . ' días';
    }

    /**
     * Formatea edad
     * Ejemplo: "2 años 4 meses"
     */
    public static function age(string $value): string
    {
        // El valor ya viene formateado del accessor, solo retornarlo
        return $value;
    }

    /**
     * Crea un array con número y unidad (útil para APIs)
     */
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

    /**
     * Conversión de valores para tablas (retorna string con unidad)
     */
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
