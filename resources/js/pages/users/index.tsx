import { Head, router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { type FormEventHandler, useState } from 'react';
import InputError from '@/components/input-error';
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
    email: string;
    role: 'admin' | 'user';
    created_at: string;
}

export default function UsersIndex() {
    const { users } = usePage<{ users: User[] }>().props;
    const [isOpen, setIsOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'user',
    });

    const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(route('users.store'), formData, {
            onSuccess: () => {
                setFormData({ name: '', email: '', password: '', role: 'user' });
                setIsOpen(false);
            },
            onError: (pageErrors: Record<string, string>) => {
                setErrors(pageErrors);
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    const handleDelete = (userId: number) => {
        if (confirm('Are you sure you want to delete this user?')) {
            router.delete(route('users.destroy', userId));
        }
    };

    const handleRoleChange = (userId: number, newRole: 'admin' | 'user') => {
        router.put(route('users.updateRole', userId), { role: newRole });
    };

    return (
        <AppLayout>
            <Head title="User Management" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">
                            User Management
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Manage system users and their permissions
                        </p>
                    </div>
                    <Dialog open={isOpen} onOpenChange={setIsOpen}>
                        <DialogTrigger asChild>
                            <Button>Add User</Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New User</DialogTitle>
                                <DialogDescription>
                                    Fill out the form to create a new user in the system
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="name">Name</Label>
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
                                        placeholder="john@example.com"
                                        disabled={processing}
                                    />
                                    {errors.email && (
                                        <InputError message={errors.email} />
                                    )}
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="password">Password</Label>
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
                                    <Label>Role</Label>
                                    <div className="flex gap-2">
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
                                            className="flex-1"
                                            disabled={processing}
                                        >
                                            User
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
                                            className="flex-1"
                                            disabled={processing}
                                        >
                                            Admin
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
                                            <span className="ml-2">Creating...</span>
                                        </>
                                    ) : (
                                        'Create User'
                                    )}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>

                {/* Users Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <table className="w-full">
                        <thead className="bg-muted">
                            <tr>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Name
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Email
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Role
                                </th>
                                <th className="px-6 py-3 text-left text-sm font-semibold">
                                    Created At
                                </th>
                                <th className="px-6 py-3 text-right text-sm font-semibold">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {users.map((user) => (
                                <tr
                                    key={user.id}
                                    className="hover:bg-muted/50 transition-colors"
                                >
                                    <td className="px-6 py-4 text-sm font-medium">
                                        {user.name}
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {user.email}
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
                                                ? 'Admin'
                                                : 'User'}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-muted-foreground">
                                        {new Date(
                                            user.created_at
                                        ).toLocaleDateString('es-ES')}
                                    </td>
                                    <td className="px-6 py-4 text-right space-x-2">
                                        <Button
                                            variant={
                                                user.role === 'user'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                handleRoleChange(user.id, 'user')
                                            }
                                        >
                                            User
                                        </Button>
                                        <Button
                                            variant={
                                                user.role === 'admin'
                                                    ? 'default'
                                                    : 'outline'
                                            }
                                            size="sm"
                                            onClick={() =>
                                                handleRoleChange(user.id, 'admin')
                                            }
                                        >
                                            Admin
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(user.id)}
                                        >
                                            Delete
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {users.length === 0 && (
                    <div className="rounded-lg border border-border border-dashed p-8 text-center">
                        <p className="text-muted-foreground">
                            No users registered yet
                        </p>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
