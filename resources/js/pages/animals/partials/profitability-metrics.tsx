import { AlertTriangle, CheckCircle } from 'lucide-react';
import React from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { Animal } from '@/types/animal';

interface ProfitabilityMetricsProps {
    animal: Animal;
}

const formatNumber = (value: number | string, decimals = 0): string => {
    const num = typeof value === 'string' ? parseFloat(value) : value;
    if (isNaN(num)) return '0';
    return num.toLocaleString('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    });
};

export default function ProfitabilityMetrics({
    animal,
}: ProfitabilityMetricsProps) {
    const { t } = useTranslation();
    const costPerKg = Number(animal.cost_per_kg_gained) || 0;
    const profitabilityScore = Number(animal.profitability_score) || 0;
    const dailyGain = Number(animal.daily_weight_gain) || 0;
    const totalCost = Number(animal.total_cost) || 0;
    const weightGained =
        (Number(animal.current_weight) || 0) -
        (Number(animal.birth_weight) || 0);

    // Determine if profitability is good (lower score is better)
    const isProfitable = profitabilityScore < 5 && profitabilityScore > 0;

    return (
        <div className="rounded-lg border border-border p-6">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-bold text-foreground">
                    {t('animals_show.profitability_metrics') ||
                        'Métricas de Rentabilidad'}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                {/* Cost per KG */}
                <div className="rounded-lg border border-border p-4">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Costo/kg
                    </p>
                    <p className="mt-2 text-2xl font-bold text-foreground">
                         ${formatNumber(costPerKg)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Inversión por kg ganado
                    </p>
                </div>

                {/* Daily Gain */}
                <div className="rounded-lg border border-border p-4">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Ganancia Diaria
                    </p>
                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {dailyGain.toLocaleString('es-ES', {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                        })}{' '}
                        kg
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Peso ganado por día
                    </p>
                </div>

                {/* Weight Gained */}
                <div className="rounded-lg border border-border p-4">
                    <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                        Peso Total
                    </p>
                    <p className="mt-2 text-2xl font-bold text-foreground">
                        {weightGained.toLocaleString('es-ES', {
                            minimumFractionDigits: 1,
                            maximumFractionDigits: 1,
                        })}{' '}
                        kg
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Desde nacimiento
                    </p>
                </div>
            </div>

            {/* Profitability Score */}
            <div className="mt-6 space-y-3 border-t border-border pt-6">
                <div>
                    <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-foreground">
                            Índice de Rentabilidad
                        </p>
                        <p className="text-3xl font-bold text-foreground">
                            {profitabilityScore === 0
                                ? '—'
                                : profitabilityScore}
                        </p>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                        Relación costo/kg ÷ ganancia/día (menor es mejor)
                    </p>
                </div>

                {/* Score breakdown */}
                {profitabilityScore > 0 && (
                    <div className="grid grid-cols-3 gap-3 rounded-lg bg-muted/50 p-4">
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Total Inv.
                            </p>
                            <p className="mt-1 font-semibold text-foreground">
                                $
                                {totalCost.toLocaleString('es-ES', {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })}
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Ganancia
                            </p>
                            <p className="mt-1 font-semibold text-foreground">
                                {dailyGain.toLocaleString('es-ES', {
                                    minimumFractionDigits: 3,
                                    maximumFractionDigits: 3,
                                })}{' '}
                                kg/d
                            </p>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground">
                                Peso Ganado
                            </p>
                            <p className="mt-1 font-semibold text-foreground">
                                {weightGained.toLocaleString('es-ES', {
                                    minimumFractionDigits: 0,
                                    maximumFractionDigits: 0,
                                })}{' '}
                                kg
                            </p>
                        </div>
                    </div>
                )}

                {/* Assessment */}
                {profitabilityScore > 0 && (
                    <div className="space-y-1 rounded-lg border border-border p-3">
                        <div className="flex items-center gap-2">
                            {isProfitable ? (
                                <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                                <AlertTriangle className="h-4 w-4 text-yellow-600" />
                            )}
                            <p className="text-sm font-medium text-foreground">
                                {isProfitable
                                    ? 'Estado: Rentable'
                                    : 'Revisar eficiencia'}
                            </p>
                        </div>
                        <p className="text-xs text-muted-foreground">
                            {isProfitable
                                ? 'Excelente relación costo-beneficio'
                                : 'Considere mejorar alimentación y sanidad'}
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
