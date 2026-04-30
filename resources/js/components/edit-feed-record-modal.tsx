import { useForm } from '@inertiajs/react';
import { Utensils } from 'lucide-react';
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

interface FeedRecord {
    id: number;
    animal_id: number;
    record_date: string;
    feed_type: string;
    quantity_kg: number;
    cost: number;
}

interface EditFeedRecordModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    record: FeedRecord | null;
}

export default function EditFeedRecordModal({
    open,
    onOpenChange,
    record,
}: EditFeedRecordModalProps) {
    const { t } = useTranslation();
    const { data, setData, put, processing, errors, reset } = useForm({
        record_date: '',
        feed_type: '',
        quantity_kg: 0,
        cost: 0,
    });

    useEffect(() => {
        if (record) {
            setData({
                record_date: record.record_date,
                feed_type: record.feed_type,
                quantity_kg: record.quantity_kg,
                cost: record.cost,
            });
        }
    }, [record]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!record) return;

        put(route('feed-records.update', record.id), {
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
                        <Utensils className="h-5 w-5 text-muted-foreground" />
                        {t('feed.add_feed_record')}
                    </DialogTitle>
                    <DialogDescription>
                        {t('feed.select_animal_and_fill_details')}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Date */}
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

                    {/* Feed Type */}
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
                            placeholder="e.g., Hay, Grain, Supplement"
                            required
                            disabled={processing}
                        />
                        {errors.feed_type && (
                            <InputError message={errors.feed_type} />
                        )}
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
