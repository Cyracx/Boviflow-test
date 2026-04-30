import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface FoodItem {
    id: number;
    name: string;
    type: string;
    quantity_kg: number;
    unit_price: number;
    supplier: string;
    purchase_date: string;
    expiration_date: string;
    status: string;
    notes: string;
}

interface Props {
    foodInventory: FoodItem;
}

export default function FoodInventoryEdit({ foodInventory }: Props) {
    const { t } = useTranslation();
    const { data, setData, patch, processing, errors } = useForm({
        name: foodInventory.name,
        type: foodInventory.type,
        quantity_kg: foodInventory.quantity_kg.toString(),
        unit_price: foodInventory.unit_price.toString(),
        supplier: foodInventory.supplier,
        purchase_date: foodInventory.purchase_date,
        expiration_date: foodInventory.expiration_date,
        status: foodInventory.status,
        notes: foodInventory.notes,
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        patch(`/food-inventory/${foodInventory.id}`);
    };

    const handleDelete = () => {
        if (
            window.confirm(
                '¿Estás seguro de que deseas eliminar este registro?',
            )
        ) {
            // Delete logic would go here
        }
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('nav.food_inventory'),
                    href: '/food-inventory',
                },
                { title: 'Editar', href: '#' },
            ]}
        >
            <Head title="Editar Alimento" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Link href="/food-inventory">
                            <Button variant="outline" size="icon">
                                <ChevronLeft className="h-4 w-4" />
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-foreground">
                                Editar Alimento
                            </h1>
                            <p className="text-muted-foreground">
                                {foodInventory.name}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Form */}
                <div className="max-w-2xl rounded-lg border border-border p-6">
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                            <div>
                                <label className="block text-sm font-medium">
                                    Nombre
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Tipo
                                </label>
                                <select
                                    value={data.type}
                                    onChange={(e) =>
                                        setData('type', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                >
                                    <option value="hay">Heno</option>
                                    <option value="grain">Grano</option>
                                    <option value="silage">Ensilaje</option>
                                    <option value="supplement">
                                        Suplemento
                                    </option>
                                    <option value="formula">Fórmula</option>
                                    <option value="other">Otro</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Cantidad (kg)
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.quantity_kg}
                                    onChange={(e) =>
                                        setData('quantity_kg', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                                {errors.quantity_kg && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.quantity_kg}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Precio Unitario
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.unit_price}
                                    onChange={(e) =>
                                        setData('unit_price', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                                {errors.unit_price && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.unit_price}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Proveedor
                                </label>
                                <input
                                    type="text"
                                    value={data.supplier}
                                    onChange={(e) =>
                                        setData('supplier', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Fecha de Compra
                                </label>
                                <input
                                    type="date"
                                    value={data.purchase_date}
                                    onChange={(e) =>
                                        setData('purchase_date', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Fecha de Vencimiento
                                </label>
                                <input
                                    type="date"
                                    value={data.expiration_date}
                                    onChange={(e) =>
                                        setData(
                                            'expiration_date',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                                {errors.expiration_date && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.expiration_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Estado
                                </label>
                                <select
                                    value={data.status}
                                    onChange={(e) =>
                                        setData('status', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                >
                                    <option value="active">Activo</option>
                                    <option value="inactive">Inactivo</option>
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium">
                                Notas
                            </label>
                            <textarea
                                value={data.notes}
                                onChange={(e) =>
                                    setData('notes', e.target.value)
                                }
                                rows={4}
                                className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                            />
                        </div>

                        <div className="flex gap-4">
                            <Button
                                type="submit"
                                disabled={processing}
                                className="flex-1"
                            >
                                Guardar Cambios
                            </Button>
                            <Link href="/food-inventory" className="flex-1">
                                <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full"
                                >
                                    Cancelar
                                </Button>
                            </Link>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
