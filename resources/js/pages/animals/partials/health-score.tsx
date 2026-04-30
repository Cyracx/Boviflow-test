import {
    AlertCircle,
    CheckCircle,
    AlertTriangle,
    ChevronDown,
} from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { Animal } from '@/types/animal';

interface HealthScoreProps {
    animal: Animal;
}

export default function HealthScore({ animal }: HealthScoreProps) {
    const { t } = useTranslation();
    const healthScore = Number(animal.health_score) || 0;
    const [expandedFactors, setExpandedFactors] = useState(false);

    // Determine status based on score
    const getStatusColor = (score: number) => {
        if (score >= 80) return 'text-green-600';
        if (score >= 60) return 'text-yellow-600';
        return 'text-red-600';
    };

    const getProgressColor = (score: number) => {
        if (score >= 80) return 'bg-green-600';
        if (score >= 60) return 'bg-yellow-600';
        return 'bg-red-600';
    };

    const getStatusLabel = (score: number) => {
        if (score >= 80) return 'health_status_excellent';
        if (score >= 60) return 'health_status_moderate';
        return 'health_status_critical';
    };

    const getIcon = (score: number) => {
        if (score >= 80) return <CheckCircle className="h-5 w-5" />;
        if (score >= 60) return <AlertTriangle className="h-5 w-5" />;
        return <AlertCircle className="h-5 w-5" />;
    };

    return (
        <div className="rounded-lg border border-border p-6">
            <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-muted p-2">
                    {getIcon(healthScore)}
                </div>
                <div>
                    <h3 className="font-semibold text-foreground">
                        {t('animals_show.health_score')}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('animals_show.health_assessment')}
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {/* Score Display */}
                <div className="rounded-lg border border-border p-4">
                    <div className="flex items-end justify-between">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase">
                                {t('animals_show.health_score_label')}
                            </p>
                            <p
                                className={`mt-2 text-4xl font-bold ${getStatusColor(
                                    healthScore,
                                )}`}
                            >
                                {healthScore}
                            </p>
                        </div>
                        <div className="text-right">
                            <p
                                className={`font-semibold ${getStatusColor(
                                    healthScore,
                                )}`}
                            >
                                {t(
                                    `animals_show.${getStatusLabel(healthScore)}`,
                                )}
                            </p>
                            <p className="text-xs text-muted-foreground">
                                {t('animals_show.health_score_max')}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Progress Bar */}
                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-medium text-foreground">
                            {t('animals_show.health_status_progress')}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {healthScore}%
                        </p>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                        <div
                            className={`h-2 rounded-full transition-all ${getProgressColor(
                                healthScore,
                            )}`}
                            style={{ width: `${healthScore}%` }}
                        />
                    </div>
                </div>

                {/* Health Factors - Collapsible */}
                <div className="border-t border-border pt-4">
                    <button
                        onClick={() => setExpandedFactors(!expandedFactors)}
                        className="mb-3 flex w-full items-center justify-between rounded-lg bg-muted/30 p-3 transition-colors hover:bg-muted/50"
                    >
                        <p className="text-sm font-medium text-foreground">
                            Factores de Evaluación
                        </p>
                        <ChevronDown
                            className={`h-4 w-4 text-muted-foreground transition-transform ${
                                expandedFactors ? 'rotate-180' : ''
                            }`}
                        />
                    </button>

                    <div
                        className="overflow-hidden transition-all duration-300 ease-in-out"
                        style={{
                            maxHeight: expandedFactors ? '500px' : '0px',
                        }}
                    >
                        <div className="space-y-2 text-sm">
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-muted-foreground">
                                    Último chequeo de salud
                                </span>
                                <span className="font-semibold text-foreground">
                                    -20 pts{' '}
                                    <span className="text-xs">
                                        (si &gt; 3m)
                                    </span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-muted-foreground">
                                    Costos médicos
                                </span>
                                <span className="font-semibold text-foreground">
                                    -10 pts{' '}
                                    <span className="text-xs">
                                        (si &gt; promedio)
                                    </span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-muted-foreground">
                                    Vacunas vencidas
                                </span>
                                <span className="font-semibold text-foreground">
                                    -15 pts{' '}
                                    <span className="text-xs">(c/u)</span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-muted-foreground">
                                    Ganancia de peso
                                </span>
                                <span className="font-semibold text-foreground">
                                    -10 pts{' '}
                                    <span className="text-xs">
                                        (si &lt; 80% promedio)
                                    </span>
                                </span>
                            </div>
                            <div className="flex items-center justify-between rounded-lg bg-muted/50 p-3">
                                <span className="text-muted-foreground">
                                    Registros de alimentación
                                </span>
                                <span className="font-semibold text-foreground">
                                    -15 pts{' '}
                                    <span className="text-xs">
                                        (si &gt; 30d)
                                    </span>
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Status Message */}
                <div className="rounded-lg border border-border p-3">
                    {healthScore >= 80 ? (
                        <>
                            <div className="flex items-center gap-2">
                                <CheckCircle className="h-5 w-5 text-green-600" />
                                <p className="font-semibold text-green-600">
                                    Animal en óptimas condiciones
                                </p>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Continúa con el protocolo de cuidado actual.
                            </p>
                        </>
                    ) : healthScore >= 60 ? (
                        <>
                            <div className="flex items-center gap-2">
                                <AlertTriangle className="h-5 w-5 text-yellow-600" />
                                <p className="font-semibold text-yellow-600">
                                    Requiere atención moderada
                                </p>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Revisa registros médicos y de alimentación
                                recientes.
                            </p>
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-2">
                                <AlertCircle className="h-5 w-5 text-red-600" />
                                <p className="font-semibold text-red-600">
                                    Estado crítico - Acción necesaria
                                </p>
                            </div>
                            <p className="mt-1 text-xs text-muted-foreground">
                                Consulta inmediatamente con veterinario. Revisa
                                alimentación y bioseguridad.
                            </p>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
