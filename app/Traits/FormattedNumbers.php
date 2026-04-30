<?php

namespace App\Traits;

use App\Helpers\NumberFormatter;

/**
 * Trait para agregar formateadores a los modelos
 * Proporciona métodos para retornar números con unidades formateadas
 */
trait FormattedNumbers
{
    /**
     * Retorna un peso formateado con unidad
     */
    public function formatWeight(float|int|null $value, int $decimals = 1): string
    {
        return NumberFormatter::weight($value, $decimals);
    }

    /**
     * Retorna un costo formateado con unidad
     */
    public function formatCurrency(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::currency($value, $decimals);
    }

    /**
     * Retorna ganancia diaria formateada
     */
    public function formatDailyGain(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::dailyGain($value, $decimals);
    }

    /**
     * Retorna días formateados
     */
    public function formatDays(int|null $value): string
    {
        return NumberFormatter::days($value);
    }

    /**
     * Retorna porcentaje formateado
     */
    public function formatPercentage(float|int|null $value, int $decimals = 0): string
    {
        return NumberFormatter::percentage($value, $decimals);
    }

    /**
     * Retorna costo por kg formateado
     */
    public function formatCostPerKg(float|int|null $value, int $decimals = 2): string
    {
        return NumberFormatter::costPerKg($value, $decimals);
    }

    /**
     * Retorna score formateado
     */
    public function formatScore(float|int|null $value, int $decimals = 0, bool $outOfHundred = false): string
    {
        return NumberFormatter::score($value, $decimals, $outOfHundred);
    }

    /**
     * Retorna cantidad de animales
     */
    public function formatAnimalCount(int|null $value): string
    {
        return NumberFormatter::animalCount($value);
    }

    /**
     * Retorna capacidad
     */
    public function formatCapacity(int|null $value): string
    {
        return NumberFormatter::capacity($value);
    }
}
