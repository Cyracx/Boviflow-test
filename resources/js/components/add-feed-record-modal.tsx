import { useForm } from '@inertiajs/react';
import { Tag } from 'lucide-react';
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

interface AddFeedRecordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    animals: Animal[];
}

export default function AddFeedRecordModal({
    open,
    onOpenChange,
    animals,
}: AddFeedRecordModalProps) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        animal_id: '',
        record_date: '',
        feed_type: '',
        quantity_kg: 0,
        cost: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!data.animal_id) {
            alert(t('feed.select_animal'));
            return;
        }

        post(route('feed-records.store', data.animal_id), {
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
                        <Tag className="h-5 w-5 text-muted-foreground" />
                        {t('feed.add_feed_record')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('feed.select_animal_and_fill_details')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Animal Select */}
                    <div className="space-y-2">
                        <Label htmlFor="animal_select">
                            {t('feed.animal_id')} *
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
                                {t('common.select')} {t('feed.animal_id')}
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

                    {/* Date and Feed Type */}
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
                            <Label htmlFor="feed_type">
                                {t('feed.feed_type')} *
                            </Label>
                            <input
                                id="feed_type"
                                type="text"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.feed_type}
                                onChange={(e) =>
                                    setData('feed_type', e.target.value)
                                }
                                placeholder={t('feed.feed_type_examples')}
                                required
                                disabled={processing}
                            />
                            {errors.feed_type && (
                                <InputError message={errors.feed_type} />
                            )}
                        </div>
                    </div>

                    {/* Quantity and Cost */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                            <Label htmlFor="quantity_kg">
                                {t('feed.quantity_kg')} *
                            </Label>
                            <input
                                id="quantity_kg"
                                type="number"
                                step="0.01"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.quantity_kg}
                                onChange={(e) =>
                                    setData(
                                        'quantity_kg',
                                        Number(e.target.value),
                                    )
                                }
                                placeholder="0.00"
                                required
                                disabled={processing}
                            />
                            {errors.quantity_kg && (
                                <InputError message={errors.quantity_kg} />
                            )}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="feed_cost">
                                {t('feed.cost_currency')} *
                            </Label>
                            <input
                                id="feed_cost"
                                type="number"
                                step="0.01"
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                                value={data.cost}
                                onChange={(e) =>
                                    setData('cost', Number(e.target.value))
                                }
                                placeholder="0.00"
                                required
                                disabled={processing}
                            />
                            {errors.cost && (
                                <InputError message={errors.cost} />
                            )}
                        </div>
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
