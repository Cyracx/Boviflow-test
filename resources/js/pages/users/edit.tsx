import { Head, router } from '@inertiajs/react';
import { usePage } from '@inertiajs/react';
import { type FormEventHandler, useState } from 'react';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

export default function EditUser() {
    const { user } = usePage<{ user: User }>().props;
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [formData, setFormData] = useState({
        name: user.name,
        email: user.email,
        password: '',
    });

    const handleSubmit: FormEventHandler<HTMLFormElement> = (e) => {
        e.preventDefault();
        setProcessing(true);
        setErrors({});

        router.put(route('users.update', user.id), formData, {
            onSuccess: () => {
                router.visit(route('users.index'));
            },
            onError: (pageErrors: Record<string, string>) => {
                setErrors(pageErrors);
            },
            onFinish: () => {
                setProcessing(false);
            },
        });
    };

    return (
        <AppLayout>
            <Head title={`Edit User - ${user.name}`} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                <div className="max-w-2xl">
                    <div className="mb-6">
                        <h1 className="text-3xl font-bold text-foreground">
                            Edit User
                        </h1>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Update user information
                        </p>
                    </div>

                    <div className="bg-white rounded-lg shadow p-6 border border-border">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-semibold">{user.name}</h2>
                                <p className="text-sm text-muted-foreground">{user.email}</p>
                            </div>
                            <Badge variant={user.role === 'admin' ? 'destructive' : 'secondary'}>
                                {user.role === 'admin' ? 'Admin' : 'User'}
                            </Badge>
                        </div>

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
                                    placeholder="User name"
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
                                    placeholder="user@example.com"
                                    disabled={processing}
                                />
                                {errors.email && (
                                    <InputError message={errors.email} />
                                )}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="password">New Password (optional)</Label>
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
                                    placeholder="Leave blank to not change"
                                    disabled={processing}
                                />
                                {errors.password && (
                                    <InputError message={errors.password} />
                                )}
                            </div>

                            <div className="flex gap-4 pt-4">
                                <Button
                                    type="submit"
                                    disabled={processing}
                                >
                                    {processing ? (
                                        <>
                                            <Spinner />
                                            <span className="ml-2">Saving...</span>
                                        </>
                                    ) : (
                                        'Save Changes'
                                    )}
                                </Button>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => router.visit(route('users.index'))}
                                    disabled={processing}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
