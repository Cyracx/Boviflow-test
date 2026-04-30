import { useForm } from '@inertiajs/react';
import { Package, Trash2 } from 'lucide-react';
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

interface FoodItem {
    id: number;
    name: string;
    type: string;
    quantity_kg: number;
    unit_price: number;
    supplier: string;
    purchase_date: string;
    expiration_date: string;
    status: 'available' | 'low_stock' | 'expired' | 'used';
    notes: string | null;
}

interface EditFoodInventoryModalProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    foodItem: FoodItem | null;
    onSuccess?: () => void;
}

export default function EditFoodInventoryModal({
    open,
    onOpenChange,
    foodItem,
    onSuccess,
}: EditFoodInventoryModalProps) {
    const { t } = useTranslation();
    const { data, setData, patch, processing, errors, reset } = useForm({
        name: '',
        type: 'hay' as const,
        quantity_kg: '',
        unit_price: '',
        supplier: '',
        purchase_date: '',
        expiration_date: '',
        status: 'available' as const,
        notes: '',
    });

    useEffect(() => {
        if (foodItem) {
            setData({
                name: foodItem.name,
                type: foodItem.type,
                quantity_kg: foodItem.quantity_kg.toString(),
                unit_price: foodItem.unit_price.toString(),
                supplier: foodItem.supplier,
                purchase_date: foodItem.purchase_date,
                expiration_date: foodItem.expiration_date,
                status: foodItem.status,
                notes: foodItem.notes || '',
            });
        }
    }, [foodItem, open]);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        if (foodItem) {
            patch(`/food-inventory/${foodItem.id}`, {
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
            foodItem &&
            window.confirm(
                '¿Estás seguro de que deseas eliminar este registro?',
            )
        ) {
            // Delete logic - use router.delete or similar
            const form = new FormData();
            fetch(`/food-inventory/${foodItem.id}`, {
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

    if (!foodItem) return null;

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Package className="h-5 w-5 text-muted-foreground" />
                        {t('food_inventory.edit_food')}
                    </DialogTitle>
                    <DialogDescription>{foodItem.name}</DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="space-y-4">
                    {/* Name */}
                    <div className="space-y-2">
                        <Label htmlFor="name">
                            {t('food_inventory.name')} *
                        </Label>
                        <input
                            id="name"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            required
                            disabled={processing}
                            placeholder={t('food_inventory.name_placeholder')}
                        />
                        <InputError message={errors.name} />
                    </div>

                    {/* Type */}
                    <div className="space-y-2">
                        <Label htmlFor="type">
                            {t('food_inventory.type')} *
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
                            <option value="hay">
                                {t('food_inventory.hay')}
                            </option>
                            <option value="grain">
                                {t('food_inventory.grain')}
                            </option>
                            <option value="silage">
                                {t('food_inventory.silage')}
                            </option>
                            <option value="supplement">
                                {t('food_inventory.supplement')}
                            </option>
                            <option value="formula">
                                {t('food_inventory.formula')}
                            </option>
                            <option value="other">
                                {t('food_inventory.other')}
                            </option>
                        </select>
                        <InputError message={errors.type} />
                    </div>

                    {/* Quantity */}
                    <div className="space-y-2">
                        <Label htmlFor="quantity_kg">
                            {t('food_inventory.quantity_kg')} *
                        </Label>
                        <input
                            id="quantity_kg"
                            type="number"
                            step="0.01"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.quantity_kg}
                            onChange={(e) =>
                                setData('quantity_kg', e.target.value)
                            }
                            required
                            disabled={processing}
                        />
                        <InputError message={errors.quantity_kg} />
                    </div>

                    {/* Unit Price */}
                    <div className="space-y-2">
                        <Label htmlFor="unit_price">
                            {t('food_inventory.unit_price')} *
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

                    {/* Supplier */}
                    <div className="space-y-2">
                        <Label htmlFor="supplier">
                            {t('food_inventory.supplier')}
                        </Label>
                        <input
                            id="supplier"
                            type="text"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.supplier}
                            onChange={(e) =>
                                setData('supplier', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.supplier} />
                    </div>

                    {/* Purchase Date */}
                    <div className="space-y-2">
                        <Label htmlFor="purchase_date">
                            {t('food_inventory.purchase_date')}
                        </Label>
                        <input
                            id="purchase_date"
                            type="date"
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 focus:outline-none"
                            value={data.purchase_date}
                            onChange={(e) =>
                                setData('purchase_date', e.target.value)
                            }
                            disabled={processing}
                        />
                        <InputError message={errors.purchase_date} />
                    </div>

                    {/* Expiration Date */}
                    <div className="space-y-2">
                        <Label htmlFor="expiration_date">
                            {t('food_inventory.expiration_date')}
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
                            {t('food_inventory.status')}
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
                                {t('food_inventory.available')}
                            </option>
                            <option value="low_stock">
                                {t('food_inventory.low_stock')}
                            </option>
                            <option value="expired">
                                {t('food_inventory.expired')}
                            </option>
                            <option value="used">
                                {t('food_inventory.used')}
                            </option>
                        </select>
                        <InputError message={errors.status} />
                    </div>

                    {/* Notes */}
                    <div className="space-y-2">
                        <Label htmlFor="notes">
                            {t('food_inventory.notes')}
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
