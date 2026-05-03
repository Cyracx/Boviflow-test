import { useForm } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import React from 'react';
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

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: 'M' | 'F';
}

interface AddHealthRecordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    animals: Animal[];
}

export default function AddHealthRecordModal({
    open,
    onOpenChange,
    animals,
}: AddHealthRecordModalProps) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        animal_id: '',
        record_date: '',
        type: 'vaccine',
        medication_name: '',
        next_dose_date: '',
        cost: 0,
        notes: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.animal_id) {
            alert(t('health.select_animal'));
            return;
        }

        post(route('health-records.store', data.animal_id), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onOpenChange(false);
            },
        });
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Heart className="h-5 w-5 text-muted-foreground" />
                        {t('health.add_health_record')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('health.select_animal_and_fill_details')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Animal Select */}
                    <div className="space-y-2">
                        <Label htmlFor="animal_select">
                            {t('health.animal_id')} *
                        </Label>
                        <select
                            id="animal_select"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.animal_id}
                            onChange={(e) =>
                                setData('animal_id', e.target.value)
                            }
                            required
                            disabled={processing}
                        >
                            <option value="">
                                {t('common.select')} {t('health.animal_id')}
                            </option>
                            {animals.map((animal) => (
                                <option key={animal.id} value={animal.uuid}>
                                    {animal.ear_number} (
                                    {animal.sex === 'M'
                                        ? t('health.male')
                                        : t('health.female')}
                                    )
                                </option>
                            ))}
                        </select>
                        {errors.animal_id && (
                            <InputError message={errors.animal_id} />
                        )}
                    </div>

                    {/* Date and Type */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="record_date">
                                {t('common.date')} *
                            </Label>
                            <input
                                id="record_date"
                                type="date"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.record_date}
                                onChange={(e) =>
                                    setData('record_date', e.target.value)
                                }
                                required
                                disabled={processing}
                            />
                            {errors.record_date && (
                                <InputError message={errors.record_date} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="type">{t('common.type')} *</Label>
                            <select
                                id="type"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.type}
                                onChange={(e) =>
                                    setData('type', e.target.value)
                                }
                                disabled={processing}
                            >
                                <option value="vaccine">
                                    {t('health.vaccine')}
                                </option>
                                <option value="dewormer">
                                    {t('health.dewormer')}
                                </option>
                                <option value="vitamin">
                                    {t('health.vitamin')}
                                </option>
                                <option value="treatment">
                                    {t('health.treatment')}
                                </option>
                            </select>
                            {errors.type && (
                                <InputError message={errors.type} />
                            )}
                        </div>
                    </div>

                    {/* Medication Name */}
                    <div className="space-y-2">
                        <Label htmlFor="medication_name">
                            {t('health.medication')} *
                        </Label>
                        <input
                            id="medication_name"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.medication_name}
                            onChange={(e) =>
                                setData('medication_name', e.target.value)
                            }
                            placeholder="e.g., Pentacel®, Ivermectin"
                            required
                            disabled={processing}
                        />
                        {errors.medication_name && (
                            <InputError message={errors.medication_name} />
                        )}
                    </div>

                    {/* Cost and Next Dose Date */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="cost">{t('animals.cost')}</Label>
                            <input
                                id="cost"
                                type="number"
                                step="0.01"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.cost}
                                onChange={(e) =>
                                    setData('cost', Number(e.target.value))
                                }
                                placeholder="0.00"
                                disabled={processing}
                            />
                            {errors.cost && (
                                <InputError message={errors.cost} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="next_dose_date">
                                {t('health.next_dose')}
                            </Label>
                            <input
                                id="next_dose_date"
                                type="date"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.next_dose_date}
                                onChange={(e) =>
                                    setData('next_dose_date', e.target.value)
                                }
                                disabled={processing}
                            />
                            {errors.next_dose_date && (
                                <InputError message={errors.next_dose_date} />
                            )}
                        </div>
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">{t('common.notes')}</Label>
                        <textarea
                            id="notes"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            placeholder={t('common.optional')}
                            rows={3}
                            disabled={processing}
                        />
                        {errors.notes && <InputError message={errors.notes} />}
                    </div>

                    {/* Submit Button */}
                    <div className="flex justify-end gap-2 border-t border-border pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                            disabled={processing}
                        >
                            {t('common.cancel')}
                        </Button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="flex min-w-32 items-center justify-center gap-2"
                        >
                            {processing ? (
                                <>
                                    <Spinner className="h-4 w-4" />
                                    {t('common.saving')}
                                </>
                            ) : (
                                t('buttons.save_record')
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
