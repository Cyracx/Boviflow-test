import { useForm } from '@inertiajs/react';
import React, { useState } from 'react';
import { useTranslation } from '@/hooks/use-translation';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import SpeciesSelector from '@/components/species-selector';

interface CreateAnimalModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
}

export default function CreateAnimalModal({
    open,
    onOpenChange,
}: CreateAnimalModalProps) {
    const { t } = useTranslation();
    const [selectedSpeciesInfo, setSelectedSpeciesInfo] = useState<any>(null);
    const { data, setData, post, processing, errors, reset } = useForm({
        species_id: '',
        ear_number: '',
        sex: 'M',
        breed: '',
        birth_date: '',
        entry_date: '',
        birth_weight: '',
        weaning_weight: '',
        one_year_weight: '',
        current_weight: '',
        current_weight_date: '',
        mating_date: '',
        insemination_date: '',
        calving_date: '',
        status: 'active',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/animals', {
            preserveScroll: true,
            only: ['animals'],
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle>{t('animals.add_new')}</DialogTitle>
                    <DialogDescription>
                        {t('common.fill_details_animal')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    <div className="space-y-2">
                        <SpeciesSelector
                            value={data.species_id}
                            onChange={(value, species) => {
                                setData('species_id', String(value));
                                setSelectedSpeciesInfo(species);
                            }}
                            error={errors.species_id as string}
                            disabled={processing}
                            required
                        />
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                            <Label htmlFor="ear_number">
                                {t('animals.ear_number')}
                            </Label>
                            <Input
                                id="ear_number"
                                type="text"
                                value={data.ear_number}
                                onChange={(e) =>
                                    setData('ear_number', e.target.value)
                                }
                                required
                                placeholder="e.g., B-001"
                                disabled={processing}
                            />
                            {errors.ear_number && (
                                <InputError message={errors.ear_number} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="sex">{t('animals.sex')}</Label>
                            <select
                                id="sex"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                value={data.sex}
                                onChange={(e) => setData('sex', e.target.value)}
                                disabled={processing}
                            >
                                <option value="M">{t('health.male')}</option>
                                <option value="F">{t('health.female')}</option>
                            </select>
                            {errors.sex && <InputError message={errors.sex} />}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="breed">{t('animals.breed')}</Label>
                            <Input
                                id="breed"
                                type="text"
                                value={data.breed || ''}
                                onChange={(e) =>
                                    setData('breed', e.target.value)
                                }
                                placeholder="e.g., Angus, Brahman"
                                disabled={processing}
                            />
                            {errors.breed && (
                                <InputError message={errors.breed} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="birth_date">
                                {t('animals.birth_date')}
                            </Label>
                            <Input
                                id="birth_date"
                                type="date"
                                value={data.birth_date}
                                onChange={(e) =>
                                    setData('birth_date', e.target.value)
                                }
                                required
                                disabled={processing}
                            />
                            {errors.birth_date && (
                                <InputError message={errors.birth_date} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="entry_date">
                                {t('animals.entry_date')}
                            </Label>
                            <Input
                                id="entry_date"
                                type="date"
                                value={data.entry_date}
                                onChange={(e) =>
                                    setData('entry_date', e.target.value)
                                }
                                disabled={processing}
                            />
                            {errors.entry_date && (
                                <InputError message={errors.entry_date} />
                            )}
                        </div>
                    </div>

                    <div>
                        <Label className="mb-3 block">
                            {t('animals.weight_records')}
                        </Label>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="birth_weight"
                                    className="text-xs"
                                >
                                    {t('animals.at_birth')}
                                </Label>
                                <Input
                                    id="birth_weight"
                                    type="number"
                                    step="0.01"
                                    value={data.birth_weight}
                                    onChange={(e) =>
                                        setData('birth_weight', e.target.value)
                                    }
                                    required
                                    placeholder="0.00"
                                    disabled={processing}
                                />
                                {errors.birth_weight && (
                                    <InputError message={errors.birth_weight} />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="weaning_weight"
                                    className="text-xs"
                                >
                                    {t('animals_extra.at_weaning')}
                                </Label>
                                <Input
                                    id="weaning_weight"
                                    type="number"
                                    step="0.01"
                                    value={data.weaning_weight}
                                    onChange={(e) =>
                                        setData(
                                            'weaning_weight',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="0.00"
                                    disabled={processing}
                                />
                                {errors.weaning_weight && (
                                    <InputError
                                        message={errors.weaning_weight}
                                    />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="one_year_weight"
                                    className="text-xs"
                                >
                                    {t('animals_extra.at_one_year')}
                                </Label>
                                <Input
                                    id="one_year_weight"
                                    type="number"
                                    step="0.01"
                                    value={data.one_year_weight}
                                    onChange={(e) =>
                                        setData(
                                            'one_year_weight',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="0.00"
                                    disabled={processing}
                                />
                                {errors.one_year_weight && (
                                    <InputError
                                        message={errors.one_year_weight}
                                    />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="current_weight"
                                    className="text-xs"
                                >
                                    {t('animals_extra.current')}
                                </Label>
                                <Input
                                    id="current_weight"
                                    type="number"
                                    step="0.01"
                                    value={data.current_weight}
                                    onChange={(e) =>
                                        setData(
                                            'current_weight',
                                            e.target.value,
                                        )
                                    }
                                    placeholder="0.00"
                                    disabled={processing}
                                />
                                {errors.current_weight && (
                                    <InputError
                                        message={errors.current_weight}
                                    />
                                )}
                            </div>
                        </div>
                    </div>

                    <div>
                        <Label className="mb-3 block">
                            {t('reproductive.title')}
                        </Label>
                        <div className="grid grid-cols-3 gap-4">
                            <div className="space-y-2">
                                <Label
                                    htmlFor="mating_date"
                                    className="text-xs"
                                >
                                    {t('animals.mating')}
                                </Label>
                                <Input
                                    id="mating_date"
                                    type="date"
                                    value={data.mating_date}
                                    onChange={(e) =>
                                        setData('mating_date', e.target.value)
                                    }
                                    disabled={processing}
                                />
                                {errors.mating_date && (
                                    <InputError message={errors.mating_date} />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="insemination_date"
                                    className="text-xs"
                                >
                                    {t('animals.insemination')}
                                </Label>
                                <Input
                                    id="insemination_date"
                                    type="date"
                                    value={data.insemination_date}
                                    onChange={(e) =>
                                        setData(
                                            'insemination_date',
                                            e.target.value,
                                        )
                                    }
                                    disabled={processing}
                                />
                                {errors.insemination_date && (
                                    <InputError
                                        message={errors.insemination_date}
                                    />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label
                                    htmlFor="calving_date"
                                    className="text-xs"
                                >
                                    {t('animals.calving')}
                                </Label>
                                <Input
                                    id="calving_date"
                                    type="date"
                                    value={data.calving_date}
                                    onChange={(e) =>
                                        setData('calving_date', e.target.value)
                                    }
                                    disabled={processing}
                                />
                                {errors.calving_date && (
                                    <InputError message={errors.calving_date} />
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="status">
                            {t('animals_extra.status')}
                        </Label>
                        <select
                            id="status"
                            className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                            value={data.status}
                            onChange={(e) => setData('status', e.target.value)}
                            disabled={processing}
                        >
                            <option value="active">
                                {t('animals.active')}
                            </option>
                            <option value="sold">$ {t('animals.sold')}</option>
                            <option value="deceased">
                                ⨯ {t('animals.deceased')}
                            </option>
                        </select>
                        {errors.status && (
                            <InputError message={errors.status} />
                        )}
                    </div>

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={processing}
                    >
                        {processing ? (
                            <>
                                <Spinner />
                                <span className="ml-2">
                                    {t('common.saving')}
                                </span>
                            </>
                        ) : (
                            t('buttons.create')
                        )}
                    </Button>
                </form>
            </DialogContent>
        </Dialog>
    );
}
