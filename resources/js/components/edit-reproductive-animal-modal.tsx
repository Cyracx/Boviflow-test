import { useForm } from '@inertiajs/react';
import { Baby } from 'lucide-react';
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

interface ReproductiveAnimal {
    id: number;
    ear_number: string;
    mating_date?: string;
    insemination_date?: string;
    calving_date?: string;
}

interface EditReproductiveAnimalModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    animal: ReproductiveAnimal | null;
}

export default function EditReproductiveAnimalModal({
    open,
    onOpenChange,
    animal,
}: EditReproductiveAnimalModalProps) {
    const { t } = useTranslation();
    const { data, setData, put, processing, errors, reset } = useForm({
        mating_date: '',
        insemination_date: '',
        calving_date: '',
    });

    useEffect(() => {
        if (animal) {
            setData({
                mating_date: animal.mating_date || '',
                insemination_date: animal.insemination_date || '',
                calving_date: animal.calving_date || '',
            });
        }
    }, [animal]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!animal) return;

        put(route('animals.update-reproductive-dates', animal.uuid), {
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
                        <Baby className="h-5 w-5 text-muted-foreground" />
                        {t('reproductive.edit_dates')}
                    </DialogTitle>
                    <DialogDescription>
                        {animal?.ear_number && (
                            <>
                                {t('common.animal')}:{' '}
                                <strong>{animal.ear_number}</strong>
                            </>
                        )}
                    </DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Mating Date */}
                    <div className="space-y-2">
                        <Label htmlFor="mating_date">
                            {t('reproductive.mating_date')}
                        </Label>
                        <input
                            id="mating_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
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

                    {/* Insemination Date */}
                    <div className="space-y-2">
                        <Label htmlFor="insemination_date">
                            {t('reproductive.insemination_date')}
                        </Label>
                        <input
                            id="insemination_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.insemination_date}
                            onChange={(e) =>
                                setData('insemination_date', e.target.value)
                            }
                            disabled={processing}
                        />
                        {errors.insemination_date && (
                            <InputError message={errors.insemination_date} />
                        )}
                    </div>

                    {/* Calving Date */}
                    <div className="space-y-2">
                        <Label htmlFor="calving_date">
                            {t('reproductive.calving_date')}
                        </Label>
                        <input
                            id="calving_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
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
