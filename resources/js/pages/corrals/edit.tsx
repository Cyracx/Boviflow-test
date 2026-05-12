import { Head, useForm } from '@inertiajs/react';
import React from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';

interface Corral {
    id: number;
    name: string;
    location: string | null;
    description: string | null;
    type: string;
    capacity: number;
    is_active: boolean;
}

interface Props {
    corral: Corral;
}

export default function Edit({ corral }: Props) {
    const { data, setData, put, processing, errors } = useForm({
        name: corral.name,
        location: corral.location || '',
        description: corral.description || '',
        capacity: corral.capacity.toString(),
        type: corral.type,
        is_active: corral.is_active,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        put(route('corrals.update', corral.id));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Editar Corral', href: '#' }]}>
            <Head title="Editar Corral" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="mx-auto max-w-2xl">
                    <div className="rounded-lg border border-border p-6">
                        <h1 className="mb-8 text-3xl font-bold text-foreground">
                            Editar Corral
                        </h1>

                        <form onSubmit={submit} className="space-y-6">
                            {/* Información Básica */}
                            <div className="border-b border-border pb-6">
                                <h2 className="mb-4 text-lg font-semibold text-foreground">
                                    Información Básica
                                </h2>

                                <div className="space-y-4">
                                    <div>
                                        <label
                                            htmlFor="name"
                                            className="block text-sm font-medium text-muted-foreground"
                                        >
                                            Nombre del Corral *
                                        </label>
                                        <Input
                                            id="name"
                                            type="text"
                                            value={data.name}
                                            onChange={(e) =>
                                                setData('name', e.target.value)
                                            }
                                            placeholder="Ej: Corral 1, Zona de Cría"
                                            required
                                        />
                                        <InputError
                                            message={errors.name}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="location"
                                            className="block text-sm font-medium text-muted-foreground"
                                        >
                                            Ubicación
                                        </label>
                                        <Input
                                            id="location"
                                            type="text"
                                            value={data.location}
                                            onChange={(e) =>
                                                setData(
                                                    'location',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ej: Sector A, Zona norte"
                                        />
                                        <InputError
                                            message={errors.location}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="description"
                                            className="block text-sm font-medium text-muted-foreground"
                                        >
                                            Descripción
                                        </label>
                                        <textarea
                                            id="description"
                                            className="block w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            rows={4}
                                            value={data.description}
                                            onChange={(e) =>
                                                setData(
                                                    'description',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Añade detalles adicionales sobre el corral"
                                        />
                                        <InputError
                                            message={errors.description}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Configuración del Corral */}
                            <div className="border-b border-border pb-6">
                                <h2 className="mb-4 text-lg font-semibold text-foreground">
                                    Configuración
                                </h2>

                                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                    <div>
                                        <label
                                            htmlFor="capacity"
                                            className="block text-sm font-medium text-muted-foreground"
                                        >
                                            Capacidad (# animales) *
                                        </label>
                                        <Input
                                            id="capacity"
                                            type="number"
                                            min="1"
                                            value={data.capacity}
                                            onChange={(e) =>
                                                setData(
                                                    'capacity',
                                                    e.target.value,
                                                )
                                            }
                                            placeholder="Ej: 50"
                                            required
                                        />
                                        <InputError
                                            message={errors.capacity}
                                            className="mt-2"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="type"
                                            className="block text-sm font-medium text-muted-foreground"
                                        >
                                            Tipo de Corral *
                                        </label>
                                        <select
                                            id="type"
                                            className="block w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={data.type}
                                            onChange={(e) =>
                                                setData('type', e.target.value)
                                            }
                                        >
                                            <option value="breeding">
                                                Cría
                                            </option>
                                            <option value="grazing">
                                                Pastoreo
                                            </option>
                                            <option value="quarantine">
                                                Cuarentena
                                            </option>
                                            <option value="hospital">
                                                Hospital
                                            </option>
                                            <option value="weaning">
                                                Destete
                                            </option>
                                            <option value="fattening">
                                                Engorde
                                            </option>
                                            <option value="other">Otro</option>
                                        </select>
                                        <InputError
                                            message={errors.type}
                                            className="mt-2"
                                        />
                                    </div>
                                </div>

                                <div className="mt-4 flex items-center gap-3">
                                    <input
                                        id="is_active"
                                        type="checkbox"
                                        checked={data.is_active}
                                        onChange={(e) =>
                                            setData(
                                                'is_active',
                                                e.target.checked,
                                            )
                                        }
                                        className="rounded border-border"
                                    />
                                    <label
                                        htmlFor="is_active"
                                        className="cursor-pointer text-sm font-medium text-foreground"
                                    >
                                        Corral activo
                                    </label>
                                </div>
                            </div>

                            {/* Acciones */}
                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    className="flex-1"
                                >
                                    {processing
                                        ? 'Guardando...'
                                        : 'Guardar Cambios'}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => window.history.back()}
                                    className="flex-1"
                                >
                                    Cancelar
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
