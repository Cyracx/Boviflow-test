import React, { useState } from 'react';
import { router, Head } from '@inertiajs/react';
import AdminLayout from '@/layouts/admin-layout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useTranslation } from '@/hooks/use-translation';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Search, AlertCircle, MapPin, LogIn } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface Farm {
    id: number;
    name: string;
    description: string;
    location: string;
    phone: string;
    email: string;
    status: string;
    subscription_plan: string;
    owner: {
        id: number;
        name: string;
        email: string;
    };
    users_count: number;
    animals_count: number;
    created_at: string;
}

interface AdminFarmsProps {
    farms: {
        data: Farm[];
        links: {
            next: string | null;
            prev: string | null;
        };
    };
    filters: {
        search: string | null;
        status: string | null;
    };
}

export default function AdminFarms({ farms, filters }: AdminFarmsProps) {
    const { t } = useTranslation();
    const [search, setSearch] = useState(filters.search || '');
    const [status, setStatus] = useState(filters.status || 'all');
    const [isOpen, setIsOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        location: '',
        phone: '',
        email: '',
    });
    const [formErrors, setFormErrors] = useState<Record<string, string>>({});
    const [processingStatus, setProcessingStatus] = useState<number | null>(
        null,
    );
    const [impersonating, setImpersonating] = useState<number | null>(null);

    const handleImpersonate = (farmId: number) => {
        setImpersonating(farmId);
        router.post(
            `/admin/farms/${farmId}/impersonate`,
            {},
            { onFinish: () => setImpersonating(null) },
        );
    };

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        router.get('/admin/farms', {
            search: search || undefined,
            status: status === 'all' ? undefined : status || undefined,
        });
    };

    const handleStatusUpdate = (farmId: number, newStatus: string) => {
        setProcessingStatus(farmId);
        router.patch(
            `/admin/farms/${farmId}/status`,
            { status: newStatus },
            {
                onFinish: () => setProcessingStatus(null),
            },
        );
    };

    const handleCreateFarm = (e: React.FormEvent) => {
        e.preventDefault();
        setFormErrors({});

        router.post('/farms', formData, {
            onError: (errors) => {
                setFormErrors(errors as Record<string, string>);
            },
            onSuccess: () => {
                setIsOpen(false);
                setFormData({
                    name: '',
                    description: '',
                    location: '',
                    phone: '',
                    email: '',
                });
            },
        });
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'active':
                return <Badge>{t('admin.active')}</Badge>;
            case 'trial':
                return <Badge variant="secondary">{t('admin.trial')}</Badge>;
            case 'suspended':
                return (
                    <Badge variant="destructive">{t('admin.suspended')}</Badge>
                );
            default:
                return <Badge variant="secondary">{status}</Badge>;
        }
    };

    return (
        <AdminLayout
            title={t('admin.farms')}
            breadcrumbs={[{ title: t('admin.farms'), href: '/admin/farms' }]}
        >
            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div>
                        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                            {t('admin.manage_farms')}
                        </h1>
                        <p className="mt-1 text-sm text-muted-foreground">
                            {farms.data.length > 0
                                ? `${farms.data.length} ${t('admin.registered')}`
                                : t('admin.no_farms')}
                        </p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button className="gap-2" size="sm">
                                <Plus className="h-4 w-4" />
                                {t('admin.create_farm')}
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                            <DialogHeader>
                                <DialogTitle>
                                    {t('admin.create_farm')}
                                </DialogTitle>
                                <DialogDescription>
                                    {t('admin.manage_farms')}
                                </DialogDescription>
                            </DialogHeader>

                            {Object.keys(formErrors).length > 0 && (
                                <Alert variant="destructive">
                                    <AlertCircle className="h-4 w-4" />
                                    <AlertDescription>
                                        {Object.values(formErrors)[0]}
                                    </AlertDescription>
                                </Alert>
                            )}

                            <form
                                onSubmit={handleCreateFarm}
                                className="space-y-4"
                            >
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="name">
                                            {t('admin.name')} *
                                        </Label>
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
                                            placeholder="ej. Rancho San Antonio"
                                        />
                                        {formErrors.name && (
                                            <p className="text-xs text-destructive">
                                                {formErrors.name}
                                            </p>
                                        )}
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="email">Email</Label>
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
                                            placeholder="granja@ejemplo.com"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="description">
                                        {t('admin.description')}
                                    </Label>
                                    <Input
                                        id="description"
                                        type="text"
                                        value={formData.description}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                description: e.target.value,
                                            })
                                        }
                                        placeholder="ej. Ganadería lechera"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label htmlFor="location">
                                            {t('admin.location')}
                                        </Label>
                                        <Input
                                            id="location"
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    location: e.target.value,
                                                })
                                            }
                                            placeholder="ej. Municipio, Depto"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <Label htmlFor="phone">
                                            {t('admin.phone')}
                                        </Label>
                                        <Input
                                            id="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    phone: e.target.value,
                                                })
                                            }
                                            placeholder="+34 123 456 789"
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full">
                                    {t('admin.create_farm')}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Filters */}
                <form
                    onSubmit={handleSearch}
                    className="grid grid-cols-1 gap-4 md:grid-cols-3"
                >
                    <div className="relative">
                        <Search className="absolute top-3 left-3 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="text"
                            placeholder={t('admin.search')}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                    <Select value={status} onValueChange={setStatus}>
                        <SelectTrigger>
                            <SelectValue
                                placeholder={t('admin.filter_status')}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">
                                {t('admin.all_status')}
                            </SelectItem>
                            <SelectItem value="active">
                                {t('admin.active')}
                            </SelectItem>
                            <SelectItem value="trial">
                                {t('admin.trial')}
                            </SelectItem>
                            <SelectItem value="suspended">
                                {t('admin.suspended')}
                            </SelectItem>
                        </SelectContent>
                    </Select>
                    <Button type="submit" variant="outline">
                        {t('admin.search')}
                    </Button>
                </form>

                {/* Farms Table */}
                <div className="overflow-hidden rounded-lg border border-border bg-card">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-border">
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.name')}
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.owner')}
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.status')}
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.users_count')}
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.animals_count')}
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium tracking-wider text-muted-foreground uppercase">
                                    {t('admin.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {farms.data.map((farm) => (
                                <tr
                                    key={farm.id}
                                    className="transition-colors hover:bg-muted/40"
                                >
                                    <td className="px-6 py-3.5 font-medium">
                                        <p className="text-foreground">
                                            {farm.name}
                                        </p>
                                        {farm.location && (
                                            <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                                                <MapPin className="h-3 w-3" />
                                                {farm.location}
                                            </p>
                                        )}
                                    </td>
                                    <td className="px-6 py-3.5 text-muted-foreground">
                                        <p className="text-foreground">
                                            {farm.owner.name}
                                        </p>
                                        <p className="text-xs">
                                            {farm.owner.email}
                                        </p>
                                    </td>
                                    <td className="px-6 py-3.5">
                                        {getStatusBadge(farm.status)}
                                    </td>
                                    <td className="px-6 py-3.5 text-right text-muted-foreground tabular-nums">
                                        {farm.users_count}
                                    </td>
                                    <td className="px-6 py-3.5 text-right text-muted-foreground tabular-nums">
                                        {farm.animals_count}
                                    </td>
                                    <td className="px-6 py-3.5 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="gap-1.5"
                                                disabled={
                                                    impersonating === farm.id
                                                }
                                                onClick={() =>
                                                    handleImpersonate(farm.id)
                                                }
                                                title="Entrar como cliente"
                                            >
                                                <LogIn className="h-3.5 w-3.5" />
                                                {impersonating === farm.id
                                                    ? 'Entrando…'
                                                    : 'Entrar'}
                                            </Button>
                                            <Select
                                                value={farm.status}
                                                onValueChange={(value) =>
                                                    handleStatusUpdate(
                                                        farm.id,
                                                        value,
                                                    )
                                                }
                                                disabled={
                                                    processingStatus === farm.id
                                                }
                                            >
                                                <SelectTrigger className="w-32">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="active">
                                                        {t('admin.active')}
                                                    </SelectItem>
                                                    <SelectItem value="trial">
                                                        {t('admin.trial')}
                                                    </SelectItem>
                                                    <SelectItem value="suspended">
                                                        {t('admin.suspended')}
                                                    </SelectItem>
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {farms.data.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-10 text-center">
                        <p className="text-sm text-muted-foreground">
                            {t('admin.no_farms')}
                        </p>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
}
