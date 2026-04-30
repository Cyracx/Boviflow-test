import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

export default function FoodInventoryCreate() {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        type: 'hay',
        quantity_kg: '',
        unit_price: '',
        supplier: '',
        purchase_date: '',
        expiration_date: '',
        status: 'active',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/food-inventory');
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('nav.food_inventory'),
                    href: '/food-inventory',
                },
                { title: 'Crear', href: '#' },
            ]}
        >
            <Head title="Crear Alimento" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/food-inventory">
                        <Button variant="outline" size="icon">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            Agregar Alimento
                        </h1>
                        <p className="text-muted-foreground">
                            Nuevo registro de inventario
                        </p>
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
                                Guardar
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
