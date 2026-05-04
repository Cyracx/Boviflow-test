import { Baby, AlertCircle } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import type { Animal } from '@/types/animal';

interface GestationStatusProps {
    animal: Animal & {
        is_pregnant?: boolean;
        gestation_days?: number;
        insemination_date?: string;
        mating_date?: string;
        calving_date?: string;
    };
}

export default function GestationStatus({ animal }: GestationStatusProps) {
    const { t } = useTranslation();
    const isPregnant = animal.is_pregnant;
    const gestationDays = animal.gestation_days || 0;
    const gestationPercentage = Math.min((gestationDays / 285) * 100, 100);

    const inseminationDate = useMemo(
        () => animal.insemination_date || animal.mating_date,
        [animal],
    );

    const expectedCalvingDate = useMemo(
        () =>
            inseminationDate
                ? new Date(
                      new Date(inseminationDate).getTime() +
                          285 * 24 * 60 * 60 * 1000,
                  )
                : null,
        [inseminationDate],
    );

    const daysRemaining = useMemo(() => {
        if (!expectedCalvingDate) return 0;
        return Math.ceil(
            (expectedCalvingDate.getTime() - new Date().getTime()) /
                (1000 * 60 * 60 * 24),
        );
    }, [expectedCalvingDate]);

    const isOverdue = useMemo(() => {
        if (!animal.calving_date) return false;
        return new Date(animal.calving_date).getTime() < new Date().getTime();
    }, [animal.calving_date]);

    if (!isPregnant) {
        return null;
    }

    return (
        <div className="rounded-lg border border-border p-6">
            <div className="mb-6 flex items-center gap-3">
                <div className="rounded-lg bg-muted p-2">
                    <Baby className="h-5 w-5 text-foreground" />
                </div>
                <div>
                    <h3 className="font-semibold text-foreground">
                        {t('animals_show.gestation_status') || 'Gestación'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                        {t('animals_show.pregnant_status') ||
                            'Animal en preñez'}
                    </p>
                </div>
            </div>

            <div className="space-y-4">
                {/* Progress bar */}
                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <p className="text-sm font-medium text-foreground">
                            {t('animals_show.gestation_progress') || 'Progreso'}
                        </p>
                        <p className="text-sm text-muted-foreground">
                            {Math.floor(gestationDays)} de 285 días
                        </p>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted">
                        <div
                            className="h-2 rounded-full bg-foreground transition-all"
                            style={{ width: `${gestationPercentage}%` }}
                        />
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                        {Math.round(gestationPercentage)}% completado
                    </p>
                </div>

                {/* Key info grid */}
                <div className="grid grid-cols-2 gap-4 border-t border-border pt-4 md:grid-cols-3">
                    {inseminationDate && (
                        <div>
                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                Inseminación
                            </p>
                            <p className="mt-1 font-medium text-foreground">
                                {new Date(inseminationDate).toLocaleDateString(
                                    'es-ES',
                                    {
                                        month: 'short',
                                        day: 'numeric',
                                    },
                                )}
                            </p>
                        </div>
                    )}
                    {expectedCalvingDate && (
                        <div>
                            <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                                Parto Estimado
                            </p>
                            <p className="mt-1 font-medium text-foreground">
                                {expectedCalvingDate.toLocaleDateString(
                                    'es-ES',
                                    {
                                        month: 'short',
                                        day: 'numeric',
                                    },
                                )}
                            </p>
                        </div>
                    )}
                    <div>
                        <p className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
                            Días Restantes
                        </p>
                        <p className="mt-1 font-medium text-foreground">
                            {Math.max(0, daysRemaining)} d
                        </p>
                    </div>
                </div>

                {/* Overdue alert */}
                {isOverdue && (
                    <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/50 p-3">
                        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-foreground" />
                        <div>
                            <p className="text-sm font-medium text-foreground">
                                Parto atrasado
                            </p>
                            <p className="text-xs text-muted-foreground">
                                Se recomienda consulta veterinaria
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
