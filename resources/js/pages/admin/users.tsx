import React, { useState } from 'react';
import { router, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Search, Shield, ShieldOff } from 'lucide-react';

interface User {
    id: number;
    name: string;
    email: string;
    is_super_admin: boolean;
    created_at: string;
}

interface AdminUsersProps {
    users: {
        data: User[];
        links: {
            next: string | null;
            prev: string | null;
        };
    };
    filters: {
        search: string | null;
        type: string | null;
    };
}

export default function AdminUsers({ users, filters }: AdminUsersProps) {
    const [search, setSearch] = useState(filters.search || '');
    const [type, setType] = useState(filters.type || 'all');
    const [processing, setProcessing] = useState<number | null>(null);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/users', {
            search: search || undefined,
            type: type === 'all' ? undefined : type || undefined,
        });
    };

    const handleMakeSuperAdmin = (userId: number) => {
        setProcessing(userId);
        router.post(
            `/admin/users/${userId}/make-super-admin`,
            {},
            {
                onFinish: () => setProcessing(null),
            },
        );
    };

    const handleRemoveSuperAdmin = (userId: number) => {
        setProcessing(userId);
        router.post(
            `/admin/users/${userId}/remove-super-admin`,
            {},
            {
                onFinish: () => setProcessing(null),
            },
        );
    };

    return (
        <AdminLayout
            title="Usuarios"
            breadcrumbs={[{ title: 'Usuarios', href: '/admin/users' }]}
        >
            <Head title="Gestión de Usuarios" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        Gestión de Usuarios
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Todos los usuarios registrados en el sistema
                    </p>
                </div>

                {/* Filtros */}
                <form
                    onSubmit={handleSearch}
                    className="grid grid-cols-1 gap-4 md:grid-cols-3"
                >
                    <div className="relative">
                        <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder="Buscar por nombre..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={type} onValueChange={setType}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filtrar por tipo" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">Todos</SelectItem>
                            <SelectItem value="super_admin">
                                Super Admin
                            </SelectItem>
                            <SelectItem value="regular">Regular</SelectItem>
                        </SelectContent>
                    </Select>
                    <Button type="submit" variant="outline">
                        Buscar
                    </Button>
                </form>

                {/* Users Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full">
                        <thead className="bg-muted">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Nombre
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Rol
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Registrado
                                </th>
                                <th className="px-6 py-3 text-right text-sm font-semibold">
                                    Acciones
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {users.data.map((user) => (
                                <tr
                                    key={user.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    <td className="px-6 py-4 text-sm font-medium text-foreground">
                                        {user.name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <Badge
                                            variant={
                                                user.is_super_admin
                                                    ? 'destructive'
                                                    : 'secondary'
                                            }
                                        >
                                            {user.is_super_admin
                                                ? 'Super Admin'
                                                : 'Regular'}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {new Date(
                                            user.created_at,
                                        ).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="space-x-2 px-6 py-4 text-right">
                                        {user.is_super_admin ? (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleRemoveSuperAdmin(
                                                        user.id,
                                                    )
                                                }
                                                disabled={
                                                    processing === user.id
                                                }
                                            >
                                                <ShieldOff className="mr-2 h-4 w-4" />
                                                Remover
                                            </Button>
                                        ) : (
                                            <Button
                                                variant="outline"
                                                size="sm"
                                                onClick={() =>
                                                    handleMakeSuperAdmin(
                                                        user.id,
                                                    )
                                                }
                                                disabled={
                                                    processing === user.id
                                                }
                                            >
                                                <Shield className="mr-2 h-4 w-4" />
                                                Promocionar
                                            </Button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {users.data.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center">
                        <p className="text-muted-foreground">
                            No hay usuarios registrados
                        </p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
