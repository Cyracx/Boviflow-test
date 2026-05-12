import { Head, useForm } from '@inertiajs/react';
import { Clipboard, Check } from 'lucide-react';
import { useState } from 'react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useTranslation } from '@/hooks/use-translation';
import AuthLayout from '@/layouts/auth-layout';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

export default function Login({ status, canResetPassword }: Props) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const [copiedField, setCopiedField] = useState<string | null>(null);

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post('/login');
    };

    const copyToClipboard = (text: string, fieldName: string) => {
        navigator.clipboard.writeText(text).then(() => {
            setCopiedField(fieldName);
            setTimeout(() => setCopiedField(null), 2000); // Resetear estado tras 2 segundos
        });
    };

    const demoCredentials = {
        email: 'demo@boviflow.test',
        password: 'Demo1234',
    };

    const loginAsDemo = () => {
        setData({
            email: demoCredentials.email,
            password: demoCredentials.password,
            remember: false,
        });
        // Enviar en el siguiente tick para que el estado se aplique antes del submit
        setTimeout(() => {
            (
                document.getElementById('demo-login-form') as HTMLFormElement
            )?.requestSubmit();
        }, 0);
    };

    return (
        <AuthLayout
            title={t('auth.welcome_back')}
            description={t('auth.enter_credentials')}
        >
            <Head title={t('auth.sign_in')} />

            {status && (
                <div className="mb-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-800 dark:border-green-800 dark:bg-green-900/20 dark:text-green-300">
                    {status}
                </div>
            )}

            <form
                id="demo-login-form"
                onSubmit={submit}
                className="flex flex-col gap-6"
            >
                <div className="grid gap-5">
                    <div className="grid gap-3">
                        <Label
                            htmlFor="email"
                            className="text-sm font-semibold"
                        >
                            {t('auth.email')}
                        </Label>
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
                            className="h-10 rounded-lg border border-input bg-background px-4 py-2 text-sm shadow-sm transition-colors focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none"
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-3">
                        <div className="flex items-center justify-between">
                            <Label
                                htmlFor="password"
                                className="text-sm font-semibold"
                            >
                                {t('auth.password')}
                            </Label>
                            {canResetPassword && (
                                <TextLink
                                    href="/forgot-password"
                                    className="text-xs text-primary transition-colors hover:text-primary/90"
                                    tabIndex={5}
                                >
                                    {t('auth.forgot_password')}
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
                            onChange={(e) =>
                                setData('password', e.target.value)
                            }
                            className="h-10 rounded-lg border border-input bg-background px-4 py-2 text-sm shadow-sm transition-colors focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:outline-none"
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3 pt-2">
                        <Checkbox
                            id="remember"
                            name="remember"
                            checked={data.remember}
                            onCheckedChange={(checked) =>
                                setData('remember', checked === true)
                            }
                            tabIndex={3}
                        />
                        <Label
                            htmlFor="remember"
                            className="cursor-pointer text-sm font-medium"
                        >
                            {t('auth.remember_me')}
                        </Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-2 h-10 w-full rounded-lg bg-primary font-semibold text-primary-foreground shadow-md transition-all duration-200 hover:bg-primary/90 disabled:opacity-50"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing ? (
                            <>
                                <Spinner />
                                <span className="ml-2">
                                    {t('auth.signing_in')}
                                </span>
                            </>
                        ) : (
                            t('auth.sign_in')
                        )}
                    </Button>
                </div>
            </form>

            {/* Sección de Credenciales de Demo integrada */}
            <div className="mb-8 rounded-2xl border border-blue-100 bg-blue-50/50 p-6 dark:border-blue-900 dark:bg-blue-950/20">
                <div className="mb-5 flex items-center justify-between">
                    <h3 className="text-base font-semibold text-blue-950 dark:text-blue-100">
                        {t('auth.demo_credentials')}
                    </h3>
                    <Button
                        type="button"
                        onClick={loginAsDemo}
                        disabled={processing}
                        className="h-9 gap-2 rounded-lg bg-blue-600 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                        {processing ? <Spinner /> : null}
                        {t('auth.access_as_demo')}
                    </Button>
                </div>

                <div className="space-y-4">
                    {/* Fila de Email */}
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                                {t('auth.email')}
                            </p>
                            <p className="font-mono text-sm text-blue-800 dark:text-blue-300">
                                {demoCredentials.email}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() =>
                                copyToClipboard(demoCredentials.email, 'email')
                            }
                            className="h-9 gap-2 rounded-lg border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-800 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-900"
                        >
                            {copiedField === 'email' ? (
                                <Check className="h-4 w-4 text-green-600" />
                            ) : (
                                <Clipboard className="h-4 w-4" />
                            )}
                            {copiedField === 'email'
                                ? t('buttons.copied')
                                : t('buttons.copy')}
                        </Button>
                    </div>

                    {/* Fila de Contraseña */}
                    <div className="flex items-center justify-between gap-4">
                        <div>
                            <p className="text-sm font-medium text-blue-900 dark:text-blue-200">
                                {t('auth.password')}
                            </p>
                            <p className="font-mono text-sm text-blue-800 dark:text-blue-300">
                                {demoCredentials.password}
                            </p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            type="button"
                            onClick={() =>
                                copyToClipboard(
                                    demoCredentials.password,
                                    'password',
                                )
                            }
                            className="h-9 gap-2 rounded-lg border-blue-200 text-blue-700 hover:bg-blue-100 hover:text-blue-800 dark:border-blue-800 dark:text-blue-300 dark:hover:bg-blue-900"
                        >
                            {copiedField === 'password' ? (
                                <Check className="h-4 w-4 text-green-600" />
                            ) : (
                                <Clipboard className="h-4 w-4" />
                            )}
                            {copiedField === 'password'
                                ? t('buttons.copied')
                                : t('buttons.copy')}
                        </Button>
                    </div>
                </div>
            </div>
        </AuthLayout>
    );
}
