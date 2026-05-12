import { router } from '@inertiajs/react';
import { LogOut } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface Farm {
    id: number;
    name: string;
    description: string;
    location: string;
    phone: string;
    email: string;
    subscription_plan: string;
    status: string;
    owner: {
        id: number;
        name: string;
        email: string;
    };
    role: string;
    animals_count: number;
    corrals_count: number;
    users_count: number;
    created_at: string;
}

interface FarmsIndexProps {
    farms: Farm[];
    isSuperAdmin?: boolean;
}

export default function FarmsIndex({
    farms,
    isSuperAdmin = false,
}: FarmsIndexProps) {
    const handleSwitchFarm = (farmId: number) => {
        router.post(`/farms/${farmId}/switch`);
    };

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="mb-8">
                    <div>
                        <h1 className="text-3xl font-bold">Mis Granjas</h1>
                        <p className="mt-1 text-muted-foreground">
                            {farms.length} granja{farms.length !== 1 ? 's' : ''}
                            {isSuperAdmin && ' (Vista de Super Admin)'}
                        </p>
                    </div>
                </div>

                {/* Si no hay granjas */}
                {farms.length === 0 && (
                    <Card className="py-12 text-center">
                        <CardContent>
                            <p className="text-muted-foreground">
                                No tienes granjas registradas. Contacta al
                                administrador del sistema.
                            </p>
                        </CardContent>
                    </Card>
                )}

                {/* Grid de granjas */}
                {farms.length > 0 && (
                    <div className="space-y-4">
                        {farms.map((farm) => (
                            <Card
                                key={farm.id}
                                className="transition-shadow hover:shadow-md"
                            >
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <CardTitle>{farm.name}</CardTitle>
                                            <CardDescription>
                                                {farm.description}
                                            </CardDescription>
                                        </div>
                                        <div className="flex flex-col gap-1 text-right">
                                            <span
                                                className={`rounded px-2 py-1 text-xs font-medium ${
                                                    farm.status === 'active'
                                                        ? 'bg-green-100 text-green-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                }`}
                                            >
                                                {farm.status === 'active'
                                                    ? 'Activa'
                                                    : 'Inactiva'}
                                            </span>
                                            <span
                                                className={`rounded px-2 py-1 text-xs font-medium ${
                                                    farm.subscription_plan ===
                                                    'premium'
                                                        ? 'bg-purple-100 text-purple-800'
                                                        : farm.subscription_plan ===
                                                            'basic'
                                                          ? 'bg-blue-100 text-blue-800'
                                                          : 'bg-green-100 text-green-800'
                                                }`}
                                            >
                                                {farm.subscription_plan}
                                            </span>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent>
                                    <div className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Ubicación
                                            </p>
                                            <p className="font-medium">
                                                {farm.location || '-'}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Animales
                                            </p>
                                            <p className="font-medium">
                                                {farm.animals_count}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Corrales
                                            </p>
                                            <p className="font-medium">
                                                {farm.corrals_count}
                                            </p>
                                        </div>
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Usuarios
                                            </p>
                                            <p className="font-medium">
                                                {farm.users_count}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mb-4 border-t pt-4">
                                        <div>
                                            <p className="text-xs text-muted-foreground">
                                                Propietario
                                            </p>
                                            <p className="font-medium">
                                                {farm.owner.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {farm.owner.email}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex justify-end gap-2">
                                        {!isSuperAdmin && (
                                            <Button
                                                onClick={() =>
                                                    handleSwitchFarm(farm.id)
                                                }
                                                className="gap-2"
                                            >
                                                <LogOut className="h-4 w-4" />
                                                Entrar
                                            </Button>
                                        )}
                                        {isSuperAdmin && (
                                            <Button variant="outline">
                                                Gestionar
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
