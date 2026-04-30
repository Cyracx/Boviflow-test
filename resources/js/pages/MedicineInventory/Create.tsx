import { Head, Link, useForm } from '@inertiajs/react';
import { ChevronLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

export default function MedicineInventoryCreate() {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        type: 'vaccine',
        quantity: '',
        unit: 'ml',
        unit_price: '',
        active_ingredient: '',
        batch_number: '',
        expiration_date: '',
        status: 'active',
        side_effects: '',
        notes: '',
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/medicine-inventory');
    };

    return (
        <AppLayout
            breadcrumbs={[
                {
                    title: t('nav.medicine_inventory'),
                    href: '/medicine-inventory',
                },
                { title: 'Crear', href: '#' },
            ]}
        >
            <Head title="Crear Medicina" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-center gap-4">
                    <Link href="/medicine-inventory">
                        <Button variant="outline" size="icon">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                    </Link>
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            Agregar Medicina
                        </h1>
                        <p className="text-muted-foreground">
                            Nuevo registro de medicinas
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
                                    <option value="vaccine">Vacuna</option>
                                    <option value="antibiotic">
                                        Antibiótico
                                    </option>
                                    <option value="dewormer">
                                        Desparasitante
                                    </option>
                                    <option value="vitamin">Vitamina</option>
                                    <option value="treatment">
                                        Tratamiento
                                    </option>
                                    <option value="other">Otro</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Cantidad
                                </label>
                                <input
                                    type="number"
                                    step="0.01"
                                    value={data.quantity}
                                    onChange={(e) =>
                                        setData('quantity', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                                {errors.quantity && (
                                    <p className="mt-1 text-sm text-red-600">
                                        {errors.quantity}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Unidad
                                </label>
                                <select
                                    value={data.unit}
                                    onChange={(e) =>
                                        setData('unit', e.target.value)
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                >
                                    <option value="ml">ml</option>
                                    <option value="l">Litro</option>
                                    <option value="mg">mg</option>
                                    <option value="g">g</option>
                                    <option value="tablet">Tableta</option>
                                    <option value="vial">Vial</option>
                                </select>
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
                                    Principio Activo
                                </label>
                                <input
                                    type="text"
                                    value={data.active_ingredient}
                                    onChange={(e) =>
                                        setData(
                                            'active_ingredient',
                                            e.target.value,
                                        )
                                    }
                                    className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium">
                                    Número de Lote
                                </label>
                                <input
                                    type="text"
                                    value={data.batch_number}
                                    onChange={(e) =>
                                        setData('batch_number', e.target.value)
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
                                Efectos Secundarios
                            </label>
                            <textarea
                                value={data.side_effects}
                                onChange={(e) =>
                                    setData('side_effects', e.target.value)
                                }
                                rows={3}
                                className="mt-1 block w-full rounded-lg border border-border px-3 py-2"
                            />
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
                                rows={3}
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
                            <Link href="/medicine-inventory" className="flex-1">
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
