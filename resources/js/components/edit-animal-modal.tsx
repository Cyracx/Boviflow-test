import { useForm } from '@inertiajs/react';
import { Edit2 } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import SpeciesSelector from '@/components/species-selector';
import type { Animal } from '@/types/animal';

interface EditAnimalModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    animal: Animal | null;
}

export default function EditAnimalModal({
    open,
    onOpenChange,
    animal,
}: EditAnimalModalProps) {
    const { t } = useTranslation();
    const [selectedSpeciesInfo, setSelectedSpeciesInfo] = useState<any>(null);
    const { data, setData, put, processing, errors, reset } = useForm({
        species_id: '',
        ear_number: '',
        sex: 'M' as 'M' | 'F',
        birth_date: '',
        birth_weight: '',
        weaning_weight: '',
        one_year_weight: '',
        current_weight: '',
        total_cost: '',
        status: 'active' as 'active' | 'sold' | 'deceased',
    });

    useEffect(() => {
        if (animal) {
            setData({
                species_id: animal.species_id?.toString() || '',
                ear_number: animal.ear_number,
                sex: animal.sex || 'M',
                birth_date: animal.birth_date,
                birth_weight: animal.birth_weight?.toString() || '',
                weaning_weight: animal.weaning_weight?.toString() || '',
                one_year_weight: animal.one_year_weight?.toString() || '',
                current_weight: animal.current_weight?.toString() || '',
                total_cost: animal.total_cost?.toString() || '',
                status:
                    (animal.status as 'active' | 'sold' | 'deceased') ||
                    'active',
            });
            if (animal.species) {
                setSelectedSpeciesInfo(animal.species);
            }
        }
    }, [animal, open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!animal) return;

        put(route('animals.update', animal.uuid), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
                window.location.reload();
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Edit2 className="h-5 w-5 text-muted-foreground" />
                        {t('animals.edit_title')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('common.update_data_for')} {animal?.ear_number}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-2">
                        <SpeciesSelector
                            value={data.species_id}
                            onChange={(value, species) => {
                                // No permitir cambiar la especie en edición
                                // setData('species_id', String(value));
                            }}
                            error={errors.species_id as string}
                            disabled={true}
                            required={false}
                            label={t('animals.species') || 'Especie'}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="ear_number">
                                {t('common.arete')} *
                            </Label>
                            <input
                                id="ear_number"
                                type="text"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.ear_number}
                                onChange={(e) =>
                                    setData('ear_number', e.target.value)
                                }
                                disabled
                            />
                            <InputError
                                message={errors.ear_number}
                                className="text-xs"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sex">{t('animals.sex')} *</Label>
                            <select
                                id="sex"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.sex}
                                onChange={(e) =>
                                    setData('sex', e.target.value as 'M' | 'F')
                                }
                            >
                                <option value="M">M</option>
                                <option value="F">F</option>
                            </select>
                            <InputError
                                message={errors.sex}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="birth_date">
                            {t('animals.birth_date')} *
                        </Label>
                        <input
                            id="birth_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.birth_date}
                            onChange={(e) =>
                                setData('birth_date', e.target.value)
                            }
                        />
                        <InputError
                            message={errors.birth_date}
                            className="text-xs"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="birth_weight">
                                {t('animals.birth_wt')}
                            </Label>
                            <input
                                id="birth_weight"
                                type="number"
                                step="0.1"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.birth_weight}
                                onChange={(e) =>
                                    setData('birth_weight', e.target.value)
                                }
                            />
                            <InputError
                                message={errors.birth_weight}
                                className="text-xs"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="weaning_weight">
                                {t('animals.weaning')}
                            </Label>
                            <input
                                id="weaning_weight"
                                type="number"
                                step="0.1"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.weaning_weight}
                                onChange={(e) =>
                                    setData('weaning_weight', e.target.value)
                                }
                            />
                            <InputError
                                message={errors.weaning_weight}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="one_year_weight">
                                {t('animals.one_yr_wt')}
                            </Label>
                            <input
                                id="one_year_weight"
                                type="number"
                                step="0.1"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.one_year_weight}
                                onChange={(e) =>
                                    setData('one_year_weight', e.target.value)
                                }
                            />
                            <InputError
                                message={errors.one_year_weight}
                                className="text-xs"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="current_weight">
                                {t('animals.current')}
                            </Label>
                            <input
                                id="current_weight"
                                type="number"
                                step="0.1"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.current_weight}
                                onChange={(e) =>
                                    setData('current_weight', e.target.value)
                                }
                            />
                            <InputError
                                message={errors.current_weight}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="total_cost">
                                {t('animals.cost')}
                            </Label>
                            <input
                                id="total_cost"
                                type="number"
                                step="0.01"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.total_cost}
                                onChange={(e) =>
                                    setData('total_cost', e.target.value)
                                }
                            />
                            <InputError
                                message={errors.total_cost}
                                className="text-xs"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="status">
                                {t('animals.status')} *
                            </Label>
                            <select
                                id="status"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.status}
                                onChange={(e) =>
                                    setData(
                                        'status',
                                        e.target.value as
                                            | 'active'
                                            | 'sold'
                                            | 'deceased',
                                    )
                                }
                            >
                                <option value="active">
                                    {t('animals.active')}
                                </option>
                                <option value="sold">
                                    {t('animals.sold')}
                                </option>
                                <option value="deceased">
                                    {t('animals.deceased')}
                                </option>
                            </select>
                            <InputError
                                message={errors.status}
                                className="text-xs"
                            />
                        </div>
                    </div>

                    <div className="flex gap-2 pt-4">
                        <Button
                            type="submit"
                            disabled={processing}
                            className="flex-1"
                        >
                            {processing ? (
                                <>
                                    <Spinner className="mr-2 h-4 w-4" />
                                    {t('common.saving')}
                                </>
                            ) : (
                                t('buttons.save')
                            )}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                            className="flex-1"
                        >
                            {t('buttons.cancel')}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
