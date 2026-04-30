import { Head, router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { type FormEventHandler, useState, useEffect } from 'react';
import InputError from '@/components/input-error';
import { useTranslation } from '@/hooks/use-translation';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import AppLayout from '@/layouts/app-layout';

interface User {
    id: number;
    name: string;
    last_name: string | null;
    email: string;
    role: 'admin' | 'user';
    status: 'online' | 'offline' | 'away';
    is_online: boolean;
    last_activity_at: string | null;
    created_at: string;
}

export default function UsersIndex() {
    const { t } = useTranslation();
    const { addToast } = useToast();
    const { users: initialUsers } = usePage<{ users: User[] }>().props;
    const [users, setUsers] = useState<User[]>(initialUsers);
    const [isOpen, setIsOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState<{
        id: number;
        name: string;
    } | null>(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        name: '',
        last_name: '',
        email: '',
        password: '',
        role: 'user' as const,
    });

    // Actualizar estado de usuarios cada 30 segundos
    useEffect(() => {
        const interval = setInterval(async () => {
            try {
                const response = await fetch(route('api.users'));
                const data = await response.json();
                setUsers(data);
            } catch (error) {
                console.error('Error fetching users:', error);
            }
        }, 30000);

        return () => clearInterval(interval);
    }, []);

    const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(route('users.store'), formData, {
            onSuccess: () => {
                setFormData({
                    name: '',
                    last_name: '',
                    email: '',
                    password: '',
                    role: 'user',
                });
                setIsOpen(false);
                addToast({
                    message: t('common.success'),
                    type: 'success',
                    duration: 3000,
                });
            },
            onError: (pageErrors: Record<string, string>) => {
                setErrors(pageErrors);
                addToast({
                    message: t('common.error'),
                    type: 'error',
                });
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const handleEditSubmit: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        if (!editingUser) return;

        setProcessing(true);
        setErrors({});

        router.put(route('users.update', editingUser.id), formData, {
            onSuccess: () => {
                setEditingUser(null);
                setIsEditOpen(false);
                setFormData({
                    name: '',
                    last_name: '',
                    email: '',
                    password: '',
                    role: 'user',
                });
                addToast({
                    message: t('common.success'),
                    type: 'success',
                    duration: 3000,
                });
            },
            onError: (pageErrors: Record<string, string>) => {
                setErrors(pageErrors);
                addToast({
                    message: t('common.error'),
                    type: 'error',
                });
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const handleDelete = (userId: number, userName: string) => {
        setUserToDelete({ id: userId, name: userName });
        setIsDeleteOpen(true);
    };

    const confirmDelete = () => {
        if (!userToDelete) return;

        setProcessing(true);
        router.delete(route('users.destroy', userToDelete.id), {
            onSuccess: () => {
                addToast({
                    message: `${t('users.user')}: ${userToDelete.name} - ${t('users.user_deleted_successfully')}`,
                    type: 'success',
                    duration: 3000,
                });
                setIsDeleteOpen(false);
                setUserToDelete(null);
            },
            onError: (errors: Record<string, string | string[]>) => {
                let errorMessage = t('common.error');
                if (errors.error) {
                    const error = Array.isArray(errors.error)
                        ? errors.error[0]
                        : errors.error;
                    // Translate error messages
                    if (
                        error.includes('users.cannot_delete_own_account') ||
                        error.includes('cannot_delete_own_account')
                    ) {
                        errorMessage = t('users.cannot_delete_own_account');
                    } else if (
                        error.includes('users.user_protected_from_deletion') ||
                        error.includes('user_protected_from_deletion')
                    ) {
                        errorMessage = t('users.user_protected_from_deletion');
                    } else if (
                        error.includes('users.user_deletion_failed') ||
                        error.includes('user_deletion_failed')
                    ) {
                        errorMessage = t('users.user_deletion_failed');
                    } else {
                        errorMessage = error;
                    }
                }
                addToast({
                    message: errorMessage,
                    type: 'error',
                    duration: 5000,
                });
                setIsDeleteOpen(false);
                setUserToDelete(null);
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const handleEdit = (user: User) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            last_name: user.last_name || '',
            email: user.email,
            password: '',
            role: user.role,
        });
        setErrors({});
        setIsEditOpen(true);
    };

    const getStatusBadge = (user: User) => {
        if (user.is_online) {
            return (
                <div className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full bg-green-500"></span>
                    <Badge className="bg-green-100 text-green-800">
                        {t('users.online')}
                    </Badge>
                </div>
            );
        } else {
            return (
                <div className="flex items-center gap-2">
                    <span className="inline-block h-2 w-2 rounded-full bg-gray-400"></span>
                    <Badge variant="secondary">{t('users.offline')}</Badge>
                </div>
            );
        }
    };

    const getLastActivityText = (lastActivityAt: string | null) => {
        if (!lastActivityAt) return t('time.never');

        const date = new Date(lastActivityAt);
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return t('time.few_seconds_ago');
        if (diffMins < 60) return `${diffMins} ${t('time.min_ago')}`;
        if (diffHours < 24) return `${diffHours}${t('time.h_ago')}`;
        return `${diffDays}${t('time.d_ago')}`;
    };

    return (
        <AppLayout>
            <Head title={t('users.title')} />

            <div className="space-y-6 px-4 py-8 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            {t('users.title')}
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            {t('animals_extra.manage_users_description')}
                        </p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button>{t('users.add_new')}</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {t('users.new_user_form')}
                                </DialogTitle>
                                <DialogDescription>
                                    {t('users.form_description')}
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">
                                        {t('users.form_name')}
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
                                        placeholder="John Doe"
                                        disabled={processing}
                                    />
                                    {errors.name && (
                                        <InputError message={errors.name} />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="last_name">
                                        {t('users.form_last_name')}
                                    </Label>
                                    <Input
                                        id="last_name"
                                        type="text"
                                        value={formData.last_name}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                last_name: e.target.value,
                                            })
                                        }
                                        placeholder="Doe"
                                        disabled={processing}
                                    />
                                    {errors.last_name && (
                                        <InputError
                                            message={errors.last_name}
                                        />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="email">
                                        {t('users.form_email')}
                                    </Label>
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
                                        placeholder="juan@ejemplo.com"
                                        disabled={processing}
                                    />
                                    {errors.email && (
                                        <InputError message={errors.email} />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">
                                        {t('users.form_password')}
                                    </Label>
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
                                        placeholder="••••••••"
                                        disabled={processing}
                                    />
                                    {errors.password && (
                                        <InputError message={errors.password} />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label>{t('users.form_role')}</Label>
                                    <div className="grid grid-cols-3 gap-2">
                                        <Button
                                            type="button"
                                            variant={
                                                formData.role === 'user'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    role: 'user',
                                                })
                                            }
                                            disabled={processing}
                                        >
                                            {t('users.user')}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={
                                                formData.role === 'veterinarian'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    role: 'veterinarian',
                                                })
                                            }
                                            disabled={processing}
                                        >
                                            {t('users.veterinarian')}
                                        </Button>
                                        <Button
                                            type="button"
                                            variant={
                                                formData.role === 'admin'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            onClick={() =>
                                                setFormData({
                                                    ...formData,
                                                    role: 'admin',
                                                })
                                            }
                                            disabled={processing}
                                        >
                                            {t('users.admin')}
                                        </Button>
                                    </div>
                                    {errors.role && (
                                        <InputError message={errors.role} />
                                    )}
                                </div>

                                <Button
                                    type="submit"
                                    className="w-full"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <Spinner />
                                            <span className="ml-2">
                                                {t('common.loading')}
                                            </span>
                                        </>
                                    ) : (
                                        t('buttons.create')
                                    )}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Edit User Modal */}
                <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>{t('users.edit')}</DialogTitle>
                            <DialogDescription>
                                {t('users.form_description')}
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleEditSubmit} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">
                                    {t('users.form_name')}
                                </Label>
                                <Input
                                    id="edit-name"
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            name: e.target.value,
                                        })
                                    }
                                    placeholder="John Doe"
                                    disabled={processing}
                                />
                                {errors.name && (
                                    <InputError message={errors.name} />
                                )}
                            </div>

                            <div className="space-y-2">
                                {' '}
                                <Label htmlFor="edit-last_name">
                                    {t('users.form_last_name')}
                                </Label>
                                <Input
                                    id="edit-last_name"
                                    type="text"
                                    value={formData.last_name}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            last_name: e.target.value,
                                        })
                                    }
                                    placeholder="Doe"
                                    disabled={processing}
                                />
                                {errors.last_name && (
                                    <InputError message={errors.last_name} />
                                )}
                            </div>

                            <div className="space-y-2">
                                {' '}
                                <Label htmlFor="edit-email">
                                    {t('users.form_email')}
                                </Label>
                                <Input
                                    id="edit-email"
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            email: e.target.value,
                                        })
                                    }
                                    placeholder="juan@ejemplo.com"
                                    disabled={processing}
                                />
                                {errors.email && (
                                    <InputError message={errors.email} />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="edit-password">
                                    {t('user_edit.new_password_optional')}
                                </Label>
                                <Input
                                    id="edit-password"
                                    type="password"
                                    value={formData.password}
                                    onChange={(e) =>
                                        setFormData({
                                            ...formData,
                                            password: e.target.value,
                                        })
                                    }
                                    placeholder="••••••••"
                                    disabled={processing}
                                />
                                <p className="text-xs text-muted-foreground">
                                    {t('user_edit.leave_blank')}
                                </p>
                                {errors.password && (
                                    <InputError message={errors.password} />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label>{t('users.form_role')}</Label>
                                <div className="grid grid-cols-3 gap-2">
                                    <Button
                                        type="button"
                                        variant={
                                            formData.role === 'user'
                                                ? 'default'
                                                : 'outline'
                                        }
                                        onClick={() =>
                                            setFormData({
                                                ...formData,
                                                role: 'user',
                                            })
                                        }
                                        disabled={processing}
                                    >
                                        {t('users.user')}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={
                                            formData.role === 'veterinarian'
                                                ? 'default'
                                                : 'outline'
                                        }
                                        onClick={() =>
                                            setFormData({
                                                ...formData,
                                                role: 'veterinarian',
                                            })
                                        }
                                        disabled={processing}
                                    >
                                        {t('users.veterinarian')}
                                    </Button>
                                    <Button
                                        type="button"
                                        variant={
                                            formData.role === 'admin'
                                                ? 'default'
                                                : 'outline'
                                        }
                                        onClick={() =>
                                            setFormData({
                                                ...formData,
                                                role: 'admin',
                                            })
                                        }
                                        disabled={processing}
                                    >
                                        {t('users.admin')}
                                    </Button>
                                </div>
                                {errors.role && (
                                    <InputError message={errors.role} />
                                )}
                            </div>

                            <div className="flex justify-end gap-2">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setIsEditOpen(false)}
                                    disabled={processing}
                                >
                                    {t('buttons.cancel')}
                                </Button>
                                <Button type="submit" disabled={processing}>
                                    {processing ? (
                                        <>
                                            <Spinner />
                                            <span className="ml-2">
                                                {t('common.loading')}
                                            </span>
                                        </>
                                    ) : (
                                        t('buttons.save')
                                    )}
                                </Button>
                            </div>
                        </form>
                    </DialogContent>
                </Dialog>

                {/* Users Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full">
                        <thead className="bg-muted">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.name')}
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.email')}
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.status')}
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.last_activity')}
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.role')}
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    {t('users.registered')}
                                </th>
                                <th className="px-6 py-3 text-right text-sm font-semibold">
                                    {t('users.actions')}
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {users.map((user) => (
                                <tr
                                    key={user.id}
                                    className="transition-colors hover:bg-muted/50"
                                >
                                    <td className="px-6 py-4 text-sm font-medium">
                                        {user.name} {user.last_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {user.email}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        {getStatusBadge(user)}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {getLastActivityText(
                                            user.last_activity_at,
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <Badge
                                            variant={
                                                user.role === 'admin'
                                                    ? 'destructive'
                                                    : 'secondary'
                                            }
                                        >
                                            {user.role === 'admin'
                                                ? t('users.admin')
                                                : t('users.user')}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {new Date(
                                            user.created_at,
                                        ).toLocaleDateString('en-US')}
                                    </td>
                                    <td className="space-x-2 px-6 py-4 text-right">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleEdit(user)}
                                        >
                                            {t('users.edit')}
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() =>
                                                handleDelete(user.id, user.name)
                                            }
                                        >
                                            {t('users.delete')}
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {users.length === 0 && (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center">
                        <p className="text-muted-foreground">
                            {t('users.no_users')}
                        </p>
                    </div>
                )}
            </div>

            {/* Modal de confirmación de eliminación */}
            <Dialog open={isDeleteOpen} onOpenChange={setIsDeleteOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {t('users.confirm_delete_title') ||
                                'Confirmar eliminación'}
                        </DialogTitle>
                    </DialogHeader>
                    <DialogDescription>
                        {userToDelete &&
                            t('users.confirm_delete').replace(
                                '{{name}}',
                                userToDelete.name,
                            )}
                    </DialogDescription>
                    <div className="flex justify-end gap-3">
                        <Button
                            variant="outline"
                            onClick={() => {
                                setIsDeleteOpen(false);
                                setUserToDelete(null);
                            }}
                            disabled={processing}
                        >
                            {t('buttons.cancel')}
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={confirmDelete}
                            disabled={processing}
                        >
                            {processing
                                ? t('common.loading')
                                : t('users.delete')}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </AppLayout>
    );
}
