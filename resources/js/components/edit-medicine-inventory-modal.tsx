import { useForm } from '@inertiajs/react';
import { Pill, Trash2 } from 'lucide-react';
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

interface MedicineItem {
    id: number;
    name: string;
    type: string;
    quantity: number;
    unit: string;
    unit_price: number;
    active_ingredient: string;
    batch_number: string;
    expiration_date: string;
    status: 'available' | 'low_stock' | 'expired' | 'used';
    side_effects: string | null;
    notes: string | null;
}

interface EditMedicineInventoryModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    medicineItem: MedicineItem | null;
    onSuccess?: () => void;
}

export default function EditMedicineInventoryModal({
    open,
    onOpenChange,
    medicineItem,
    onSuccess,
}: EditMedicineInventoryModalProps) {
    const { t } = useTranslation();
    const { data, setData, patch, processing, errors, reset } = useForm({
        name: '',
        type: 'vaccine' as const,
        quantity: '',
        unit: 'dose' as const,
        unit_price: '',
        active_ingredient: '',
        batch_number: '',
        expiration_date: '',
        status: 'available' as const,
        side_effects: '',
        notes: '',
    });

    // Update form data when medicineItem changes
    useEffect(() => {
        if (medicineItem) {
            setData({
                name: medicineItem.name,
                type: medicineItem.type,
                quantity: medicineItem.quantity.toString(),
                unit: medicineItem.unit,
                unit_price: medicineItem.unit_price.toString(),
                active_ingredient: medicineItem.active_ingredient,
                batch_number: medicineItem.batch_number,
                expiration_date: medicineItem.expiration_date,
                status: medicineItem.status,
                side_effects: medicineItem.side_effects || '',
                notes: medicineItem.notes || '',
            });
        }
    }, [medicineItem, open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (medicineItem) {
            patch(`/medicine-inventory/${medicineItem.id}`, {
                preserveScroll: true,
                onSuccess: () => {
                    reset();
                    onOpenChange(false);
                    if (onSuccess) {
                        onSuccess();
                    }
                },
            });
        }
    };

    const handleDelete = () => {
        if (
            medicineItem &&
            window.confirm(
                '¿Estás seguro de que deseas eliminar este registro?',
            )
        ) {
            // Delete logic
            fetch(`/medicine-inventory/${medicineItem.id}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-Token':
                        document
                            .querySelector('meta[name="csrf-token"]')
                            ?.getAttribute('content') || '',
                },
            }).then(() => {
                onOpenChange(false);
                if (onSuccess) {
                    onSuccess();
                }
            });
        }
    };

    if (!medicineItem) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Pill className="h-5 w-5 text-muted-foreground" />
                        {t('medicine_inventory.edit_medicine')}
                    </DialogTitle>
                    <DialogDescription>{medicineItem.name}</DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            {t('medicine_inventory.name')} *
                        </Label>
                        <input
                            id="name"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            disabled={processing}
                            placeholder={t(
                                'medicine_inventory.name_placeholder',
                            )}
                        />
                        <InputError message={errors.name} />
                    </div>

                    {/* Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type">
                            {t('medicine_inventory.type')} *
                        </Label>
                        <select
                            id="type"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.type}
                            onChange={(e) =>
                                setData('type', e.target.value as any)
                            }
                            disabled={processing}
                        >
                            <option value="vaccine">
                                {t('medicine_inventory.vaccine')}
                            </option>
                            <option value="dewormer">
                                {t('medicine_inventory.dewormer')}
                            </option>
                            <option value="antibiotic">
                                {t('medicine_inventory.antibiotic')}
                            </option>
                            <option value="vitamin">
                                {t('medicine_inventory.vitamin')}
                            </option>
                            <option value="supplement">
                                {t('medicine_inventory.supplement')}
                            </option>
                            <option value="treatment">
                                {t('medicine_inventory.treatment')}
                            </option>
                            <option value="other">
                                {t('medicine_inventory.other')}
                            </option>
                        </select>
                        <InputError message={errors.type} />
                    </div>

                    {/* Quantity */}
                    <div className="space-y-2">
                        <Label htmlFor="quantity">
                            {t('medicine_inventory.quantity')} *
                        </Label>
                        <input
                            id="quantity"
                            type="number"
                            step="0.01"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.quantity}
                            onChange={(e) =>
                                setData('quantity', e.target.value)
                            }
                            required
                            disabled={processing}
                        />
                        <InputError message={errors.quantity} />
                    </div>

                    {/* Unit */}
                    <div className="space-y-2">
                        <Label htmlFor="unit">
                            {t('medicine_inventory.unit')} *
                        </Label>
                        <select
                            id="unit"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.unit}
                            onChange={(e) =>
                                setData('unit', e.target.value as any)
                            }
                            disabled={processing}
                        >
                            <option value="dose">
                                {t('medicine_inventory.dose')}
                            </option>
                            <option value="ml">
                                {t('medicine_inventory.ml')}
                            </option>
                            <option value="g">
                                {t('medicine_inventory.gram')}
                            </option>
                            <option value="bottle">
                                {t('medicine_inventory.bottle')}
                            </option>
                            <option value="box">
                                {t('medicine_inventory.box')}
                            </option>
                            <option value="vial">
                                {t('medicine_inventory.vial')}
                            </option>
                        </select>
                        <InputError message={errors.unit} />
                    </div>

                    {/* Unit Price */}
                    <div className="space-y-2">
                        <Label htmlFor="unit_price">
                            {t('medicine_inventory.unit_price')} *
                        </Label>
                        <input
                            id="unit_price"
                            type="number"
                            step="0.01"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.unit_price}
                            onChange={(e) =>
                                setData('unit_price', e.target.value)
                            }
                            required
                            disabled={processing}
                        />
                        <InputError message={errors.unit_price} />
                    </div>

                    {/* Active Ingredient */}
                    <div className="space-y-2">
                        <Label htmlFor="active_ingredient">
                            {t('medicine_inventory.active_ingredient')}
                        </Label>
                        <input
                            id="active_ingredient"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.active_ingredient}
                            onChange={(e) =>
                                setData('active_ingredient', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.active_ingredient} />
                    </div>

                    {/* Batch Number */}
                    <div className="space-y-2">
                        <Label htmlFor="batch_number">
                            {t('medicine_inventory.batch_number')}
                        </Label>
                        <input
                            id="batch_number"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.batch_number}
                            onChange={(e) =>
                                setData('batch_number', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.batch_number} />
                    </div>

                    {/* Expiration Date */}
                    <div className="space-y-2">
                        <Label htmlFor="expiration_date">
                            {t('medicine_inventory.expiration_date')}
                        </Label>
                        <input
                            id="expiration_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.expiration_date}
                            onChange={(e) =>
                                setData('expiration_date', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.expiration_date} />
                    </div>

                    {/* Status */}
                    <div className="space-y-2">
                        <Label htmlFor="status">
                            {t('medicine_inventory.status')}
                        </Label>
                        <select
                            id="status"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.status}
                            onChange={(e) =>
                                setData('status', e.target.value as any)
                            }
                            disabled={processing}
                        >
                            <option value="available">
                                {t('medicine_inventory.available')}
                            </option>
                            <option value="low_stock">
                                {t('medicine_inventory.low_stock')}
                            </option>
                            <option value="expired">
                                {t('medicine_inventory.expired')}
                            </option>
                            <option value="used">
                                {t('medicine_inventory.used')}
                            </option>
                        </select>
                        <InputError message={errors.status} />
                    </div>

                    {/* Side Effects */}
                    <div className="space-y-2">
                        <Label htmlFor="side_effects">
                            {t('medicine_inventory.side_effects')}
                        </Label>
                        <textarea
                            id="side_effects"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            rows={2}
                            value={data.side_effects}
                            onChange={(e) =>
                                setData('side_effects', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.side_effects} />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">
                            {t('medicine_inventory.notes')}
                        </Label>
                        <textarea
                            id="notes"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            rows={3}
                            value={data.notes}
                            onChange={(e) => setData('notes', e.target.value)}
                            disabled={processing}
                        />
                        <InputError message={errors.notes} />
                    </div>

                    {/* Buttons */}
                    <div className="flex justify-between gap-3 pt-4">
                        <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={handleDelete}
                            disabled={processing}
                            className="flex items-center gap-2"
                        >
                            <Trash2 className="h-4 w-4" />
                            {t('common.delete')}
                        </Button>
                        <div className="flex gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => onOpenChange(false)}
                                disabled={processing}
                            >
                                {t('common.cancel')}
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing ? (
                                    <Spinner className="h-4 w-4" />
                                ) : (
                                    t('common.save')
                                )}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
}
