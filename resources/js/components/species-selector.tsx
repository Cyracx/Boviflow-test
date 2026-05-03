import React, { useState, useEffect } from 'react';
import { useTranslation } from '@/hooks/use-translation';
import { Label } from '@/components/ui/label';
import InputError from '@/components/input-error';
import { Spinner } from '@/components/ui/spinner';

interface Species {
    id: number;
    name: string;
    display_name: string;
    scientific_name?: string;
    description?: string;
    parameters?: {
        birth_weight_min: number;
        birth_weight_max: number;
        weaning_weight_min: number;
        weaning_weight_max: number;
        weaning_age_min: number;
        weaning_age_max: number;
        one_year_weight_min: number;
        one_year_weight_max: number;
        expected_daily_weight_gain_min: number;
        expected_daily_weight_gain_max: number;
        gestation_days_min: number;
        gestation_days_avg: number;
        gestation_days_max: number;
        supports_milking: boolean;
        expected_wool_production_kg: number | null;
        lactation_cycle_days: number | null;
    };
}

interface SpeciesSelectorProps {
    value: string | number;
    onChange: (value: string | number, species?: Species) => void;
    error?: string;
    disabled?: boolean;
    required?: boolean;
    label?: string;
    onSpeciesChange?: (species: Species | null) => void;
}

export default function SpeciesSelector({
    value,
    onChange,
    error,
    disabled = false,
    required = false,
    label,
    onSpeciesChange,
}: SpeciesSelectorProps) {
    const { t } = useTranslation();
    const [species, setSpecies] = useState<Species[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedSpecies, setSelectedSpecies] = useState<Species | null>(
        null,
    );

    useEffect(() => {
        const fetchSpecies = async () => {
            try {
                setLoading(true);
                const response = await fetch('/api/species');
                if (response.ok) {
                    const data = await response.json();
                    setSpecies(data);

                    // Si hay un valor seleccionado, buscar la especie correspondiente
                    if (value) {
                        const selected = data.find(
                            (s: Species) => s.id === parseInt(String(value)),
                        );
                        if (selected) {
                            setSelectedSpecies(selected);
                            if (onSpeciesChange) {
                                onSpeciesChange(selected);
                            }
                        }
                    }
                }
            } catch (error) {
                console.error('Error fetching species:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSpecies();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newValue = e.target.value;
        const selected = species.find((s) => s.id === parseInt(newValue));

        setSelectedSpecies(selected || null);
        onChange(newValue, selected);

        if (onSpeciesChange) {
            onSpeciesChange(selected || null);
        }
    };

    if (loading) {
        return (
            <div className="space-y-2">
                <Label>{label || t('animals.species') || 'Especie'}</Label>
                <div className="flex h-10 items-center justify-center">
                    <Spinner />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-2">
            <Label htmlFor="species_id">
                {label || t('animals.species') || 'Especie'}
                {required && <span className="text-destructive"> *</span>}
            </Label>

            <select
                id="species_id"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                value={value || ''}
                onChange={handleChange}
                disabled={disabled || loading}
                required={required}
            >
                <option value="">
                    {t('common.select') || 'Seleccionar especie...'}
                </option>
                {species.map((s) => (
                    <option key={s.id} value={s.id}>
                        {s.display_name}
                        {s.scientific_name && ` (${s.scientific_name})`}
                    </option>
                ))}
            </select>

            {error && <InputError message={error} />}

            {/* Mostrar información de la especie seleccionada */}
            {selectedSpecies && selectedSpecies.parameters && (
                <div className="mt-3 rounded-md border border-muted bg-muted/50 p-3 text-sm">
                    <p className="mb-2 font-semibold">
                        {selectedSpecies.display_name} -{' '}
                        {selectedSpecies.scientific_name}
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                            <span className="font-medium">
                                {t('animals.birth_weight')}:
                            </span>{' '}
                            {selectedSpecies.parameters.birth_weight_min} -{' '}
                            {selectedSpecies.parameters.birth_weight_max} kg
                        </div>
                        <div>
                            <span className="font-medium">
                                {t('reproductive.calving')}:
                            </span>{' '}
                            {selectedSpecies.parameters.gestation_days_min} -{' '}
                            {selectedSpecies.parameters.gestation_days_max}{' '}
                            {t('common.days')}
                        </div>
                        <div>
                            <span className="font-medium">
                                {t('animals.daily_gain')}
                            </span>{' '}
                            {selectedSpecies.parameters
                                .expected_daily_weight_gain_min -
                                selectedSpecies.parameters
                                    .expected_daily_weight_gain_max}
                            kg/{t('common.days')}
                        </div>
                        <div>
                            <span className="font-medium">
                                {t('animals.mating')}:
                            </span>{' '}
                            {selectedSpecies.parameters.supports_milking
                                ? t('common.yes')
                                : t('common.no')}
                        </div>
                    </div>
                    {selectedSpecies.description && (
                        <p className="mt-2 text-xs text-muted-foreground italic">
                            {selectedSpecies.description}
                        </p>
                    )}
                </div>
            )}
        </div>
    );
}
