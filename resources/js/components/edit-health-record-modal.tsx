import { useForm } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import React, { useEffect } from 'react';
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

interface HealthRecord {
    id: number;
    animal_id: number;
    record_date: string;
    type: 'vaccine' | 'dewormer' | 'vitamin' | 'treatment';
    medication_name: string;
    next_dose_date: string | null;
    cost: number;
    notes: string | null;
}

interface EditHealthRecordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    record: HealthRecord | null;
}

export default function EditHealthRecordModal({
    open,
    onOpenChange,
    record,
}: EditHealthRecordModalProps) {
    const { t } = useTranslation();
    const { data, setData, put, processing, errors, reset } = useForm({
        record_date: '',
        type: 'vaccine' as 'vaccine' | 'dewormer' | 'vitamin' | 'treatment',
        medication_name: '',
        next_dose_date: '',
        cost: 0,
        notes: '',
    });

    useEffect(() => {
        if (record) {
            setData({
                record_date: record.record_date,
                type: record.type,
                medication_name: record.medication_name,
                next_dose_date: record.next_dose_date || '',
                cost: record.cost,
                notes: record.notes || '',
            });
        }
    }, [record]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!record) return;

        put(route('health-records.update', record.id), {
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
                                    setData(
                                        'type',
                                        e.target.value as
                                            | 'vaccine'
                                            | 'dewormer'
                                            | 'vitamin'
                                            | 'treatment',
                                    )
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
                            {t('buttons.cancel')}
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing ? (
                                <>
                                    <Spinner className="mr-2 h-4 w-4" />
                                    {t('common.saving')}
                                </>
                            ) : (
                                t('buttons.save')
                            )}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
