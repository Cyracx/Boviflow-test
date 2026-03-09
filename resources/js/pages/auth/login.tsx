import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Copy, Check } from 'lucide-react';
import AuthLayout from '@/layouts/auth-layout';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({
    status,
    canResetPassword,
}: Props) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [copiedField, setCopiedField] = useState<string | null>(null);

    const copyToClipboard = (text: string, field: string) => {
        navigator.clipboard.writeText(text);
        setCopiedField(field);
        setTimeout(() => setCopiedField(null), 2000);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AuthLayout
            title="Welcome Back"
            description="Enter your email and password to access your account"
        >
            <Head title="Sign In" />

            {status && (
                <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm font-medium text-green-800 border border-green-200 dark:bg-green-900/20 dark:text-green-300 dark:border-green-800">
                    {status}
                </div>
            )}

            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-5">
                    <div className="grid gap-3">
                        <Label htmlFor="email" className="text-sm font-semibold">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            name="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            placeholder="yourname@email.com"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="h-10 rounded-lg border border-input bg-background px-4 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-3">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password" className="text-sm font-semibold">Password</Label>
                            {canResetPassword && (
                                <TextLink
                                    href="/forgot-password"
                                    className="text-xs text-primary hover:text-primary/90 transition-colors"
                                    tabIndex={5}
                                >
                                    Forgot your password?
                                </TextLink>
                            )}
                        </div>
                        <Input
                            id="password"
                            type="password"
                            name="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            placeholder="••••••••"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="h-10 rounded-lg border border-input bg-background px-4 py-2 text-sm shadow-sm transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3 pt-2">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onCheckedChange={(checked) => setData('remember', checked === true)}
                            tabIndex={3}
                        />
                        <Label htmlFor="remember" className="text-sm font-medium cursor-pointer">Remember me</Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-2 h-10 w-full rounded-lg bg-primary text-primary-foreground font-semibold shadow-md hover:bg-primary/90 disabled:opacity-50 transition-all duration-200"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing ? (
                            <>
                                <Spinner />
                                <span className="ml-2">Signing in...</span>
                            </>
                        ) : (
                            'Sign In'
                        )}
                    </Button>
                </div>
            </form>

            {/* Credenciales de Demo */}
            <div className="mt-6 rounded-lg border border-blue-200 bg-blue-50 p-4 dark:bg-blue-900/20 dark:border-blue-800">
                <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-300 mb-3">
                    Credenciales de Demo
                </h3>
                <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-blue-800 dark:text-blue-400 font-medium mb-1">Email</p>
                            <p className="text-sm text-blue-900 dark:text-blue-200 font-mono truncate">
                                demo@boviflow.test
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard('demo@boviflow.test', 'email')}
                            className="h-8 px-3 border-blue-300 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/40"
                        >
                            {copiedField === 'email' ? (
                                <>
                                    <Check className="w-3.5 h-3.5 mr-1" />
                                    <span className="text-xs">Copiado</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5 mr-1" />
                                    <span className="text-xs">Copiar</span>
                                </>
                            )}
                        </Button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                        <div className="flex-1 min-w-0">
                            <p className="text-xs text-blue-800 dark:text-blue-400 font-medium mb-1">Contraseña</p>
                            <p className="text-sm text-blue-900 dark:text-blue-200 font-mono">
                                Demo1234
                            </p>
                        </div>
                        <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => copyToClipboard('Demo1234', 'password')}
                            className="h-8 px-3 border-blue-300 text-blue-700 hover:bg-blue-100 dark:border-blue-700 dark:text-blue-300 dark:hover:bg-blue-900/40"
                        >
                            {copiedField === 'password' ? (
                                <>
                                    <Check className="w-3.5 h-3.5 mr-1" />
                                    <span className="text-xs">Copiado</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5 mr-1" />
                                    <span className="text-xs">Copiar</span>
                                </>
                            )}
                        </Button>
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
}
