import React, { useState } from 'react';
import { router, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface User {
    id: number;
    name: string;
    email: string;
    is_super_admin: boolean;
}

interface AdminSettingsProps {
    user: User;
}

export default function AdminSettings({ user }: AdminSettingsProps) {
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        password: '',
        password_confirmation: '',
        current_password: '',
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [processing, setProcessing] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});
        setSuccess(false);

        router.put('/admin/settings', formData, {
            onSuccess: () => {
                setSuccess(true);
                setFormData({
                    name: formData.name,
                    email: formData.email,
                    password: '',
                    password_confirmation: '',
                    current_password: '',
                });
                setTimeout(() => setSuccess(false), 3000);
            },
            onError: (pageErrors) => {
                setErrors(pageErrors as Record<string, string>);
            },
            onFinish: () => setProcessing(false),
        });
    };

    return (
        <AdminLayout
            title="Configuración"
            breadcrumbs={[
                { title: 'Dashboard', href: '/admin' },
                { title: 'Configuración', href: '/admin/settings' },
            ]}
        >
            <Head title="Configuración de Super Admin" />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        Configuración
                    </h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Administra tu información de super admin
                    </p>
                </div>

                {/* Success Message */}
                {success && (
                    <Alert className="border-green-200 bg-green-50">
                        <AlertCircle className="h-4 w-4 text-green-600" />
                        <AlertDescription className="text-green-800">
                            Configuración actualizada correctamente
                        </AlertDescription>
                    </Alert>
                )}

                {/* Settings Form */}
                <div className="max-w-2xl rounded-lg border border-border bg-card p-6">
                    <h2 className="mb-6 text-lg font-bold text-foreground">
                        Información de Cuenta
                    </h2>

                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Name Field */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre Completo</Label>
                            <Input
                                id="name"
                                type="text"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        name: e.target.value,
                                    })
                                }
                                disabled={processing}
                                className={
                                    errors.name ? 'border-destructive' : ''
                                }
                            />
                            {errors.name && (
                                <p className="text-xs text-destructive">
                                    {errors.name}
                                </p>
                            )}
                        </div>

                        {/* Email Field */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Correo Electrónico</Label>
                            <Input
                                id="email"
                                type="email"
                                value={formData.email}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        email: e.target.value,
                                    })
                                }
                                disabled={processing}
                                className={
                                    errors.email ? 'border-destructive' : ''
                                }
                            />
                            {errors.email && (
                                <p className="text-xs text-destructive">
                                    {errors.email}
                                </p>
                            )}
                        </div>

                        {/* Divider */}
                        <div className="border-t border-border pt-6">
                            <h3 className="mb-4 font-semibold text-foreground">
                                Cambiar Contraseña
                            </h3>
                            <p className="mb-4 text-sm text-muted-foreground">
                                Deja en blanco si no deseas cambiar tu
                                contraseña
                            </p>
                        </div>

                        {/* Current Password */}
                        <div className="space-y-2">
                            <Label htmlFor="current_password">
                                Contraseña Actual
                            </Label>
                            <Input
                                id="current_password"
                                type="password"
                                value={formData.current_password}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        current_password: e.target.value,
                                    })
                                }
                                disabled={processing}
                                placeholder="••••••••"
                                className={
                                    errors.current_password
                                        ? 'border-destructive'
                                        : ''
                                }
                            />
                            {errors.current_password && (
                                <p className="text-xs text-destructive">
                                    {errors.current_password}
                                </p>
                            )}
                        </div>

                        {/* New Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Nueva Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        password: e.target.value,
                                    })
                                }
                                disabled={processing}
                                placeholder="••••••••"
                                className={
                                    errors.password ? 'border-destructive' : ''
                                }
                            />
                            {errors.password && (
                                <p className="text-xs text-destructive">
                                    {errors.password}
                                </p>
                            )}
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password_confirmation">
                                Confirmar Contraseña
                            </Label>
                            <Input
                                id="password_confirmation"
                                type="password"
                                value={formData.password_confirmation}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        password_confirmation: e.target.value,
                                    })
                                }
                                disabled={processing}
                                placeholder="••••••••"
                                className={
                                    errors.password_confirmation
                                        ? 'border-destructive'
                                        : ''
                                }
                            />
                            {errors.password_confirmation && (
                                <p className="text-xs text-destructive">
                                    {errors.password_confirmation}
                                </p>
                            )}
                        </div>

                        {/* Submit Button */}
                        <div className="flex justify-end gap-4 pt-4">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={processing}
                                onClick={() =>
                                    setFormData({
                                        name: user.name,
                                        email: user.email,
                                        password: '',
                                        password_confirmation: '',
                                        current_password: '',
                                    })
                                }
                            >
                                Cancelar
                            </Button>
                            <Button type="submit" disabled={processing}>
                                {processing
                                    ? 'Guardando...'
                                    : 'Guardar Cambios'}
                            </Button>
                        </div>
                    </form>
                </div>

                {/* Admin Info */}
                <div className="max-w-2xl rounded-lg border border-border bg-card p-6">
                    <h2 className="mb-4 text-lg font-bold text-foreground">
                        Información de Super Admin
                    </h2>
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                                Estado
                            </span>
                            <span className="font-medium text-foreground">
                                Super Admin Activo
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                                ID de Usuario
                            </span>
                            <span className="font-medium text-foreground">
                                #{user.id}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm text-muted-foreground">
                                Permisos
                            </span>
                            <span className="font-medium text-foreground">
                                Acceso Total al Sistema
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
}
