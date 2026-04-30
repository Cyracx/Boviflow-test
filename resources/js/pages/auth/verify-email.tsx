import { useForm } from '@inertiajs/react';
import { CheckCircle, Mail } from 'lucide-react';
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';

export default function VerifyEmail() {
    const { addToast } = useToast();
    const [step, setStep] = useState<'code' | 'password' | 'confirmation'>(
        'code',
    );
    const [userEmail, setUserEmail] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [otpValues, setOtpValues] = useState(['', '', '', '', '', '']);
    const [csrfToken, setCsrfToken] = useState('');
    const [canResend, setCanResend] = useState(true);
    const [resendCountdown, setResendCountdown] = useState(0);
    const otpInputs = useRef<(HTMLInputElement | null)[]>([]);

    const codeForm = useForm({
        email: '',
        code: '',
    });

    const passwordForm = useForm({
        email: '',
        password: '',
        password_confirmation: '',
    });

    // Obtener token CSRF al cargar el componente
    React.useEffect(() => {
        fetch('/api/csrf-token')
            .then((res) => res.json())
            .then((data) => setCsrfToken(data.csrf_token))
            .catch((err) => console.error('Error fetching CSRF token:', err));
    }, []);

    // Manejar countdown para reenviar código
    React.useEffect(() => {
        if (resendCountdown <= 0) {
            setCanResend(true);
            return;
        }

        const timer = setTimeout(() => {
            setResendCountdown(resendCountdown - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [resendCountdown]);

    const handleResendCode = async () => {
        if (!codeForm.data.email) {
            addToast({
                message: 'Por favor ingresa tu correo electrónico',
                type: 'error',
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/resend-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken,
                },
                body: JSON.stringify({ email: codeForm.data.email }),
            });

            const data = await response.json();

            if (!response.ok) {
                addToast({
                    message: data.message || 'Error al reenviar el código',
                    type: 'error',
                });
            } else {
                addToast({
                    message: data.message || 'Código reenviado correctamente',
                    type: 'success',
                });
                setCanResend(false);
                setResendCountdown(30); // 30 segundos de cooldown
                setOtpValues(['', '', '', '', '', '']); // Limpiar OTP
            }
        } catch {
            addToast({
                message: 'Ocurrió un error al reenviar el código',
                type: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleOtpChange = (index: number, value: string) => {
        if (!/^\d?$/.test(value)) return; // Solo permite dígitos

        const newOtpValues = [...otpValues];
        newOtpValues[index] = value;
        setOtpValues(newOtpValues);

        // Mover al siguiente input si se ingresó un dígito
        if (value && index < 5) {
            otpInputs.current[index + 1]?.focus();
        }

        // Actualizar el código completo en el form
        if (newOtpValues.every((v) => v)) {
            codeForm.setData('code', newOtpValues.join(''));
        }
    };

    const handleOtpKeyDown = (
        index: number,
        e: React.KeyboardEvent<HTMLInputElement>,
    ) => {
        if (e.key === 'Backspace' && !otpValues[index] && index > 0) {
            otpInputs.current[index - 1]?.focus();
        }
    };

    const handleOtpPaste = (
        index: number,
        e: React.ClipboardEvent<HTMLInputElement>,
    ) => {
        e.preventDefault();

        // Obtener el contenido pegado
        const pastedData = e.clipboardData.getData('text');
        // Extraer solo dígitos
        const digits = pastedData.replace(/\D/g, '').slice(0, 6);

        if (digits.length === 0) {
            return;
        }

        // Distribuir los dígitos entre los campos
        const newOtpValues = [...otpValues];
        for (let i = 0; i < digits.length && index + i < 6; i++) {
            newOtpValues[index + i] = digits[i];
        }
        setOtpValues(newOtpValues);

        // Actualizar el código completo en el form
        if (newOtpValues.every((v) => v)) {
            codeForm.setData('code', newOtpValues.join(''));
        }

        // Focus en el último campo completado
        const lastFilledIndex = Math.min(index + digits.length - 1, 5);
        setTimeout(() => {
            otpInputs.current[lastFilledIndex]?.focus();
        }, 0);
    };

    const handleVerifyCode = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!otpValues.every((v) => v)) {
            addToast({
                message: 'Por favor ingresa todos los dígitos del código',
                type: 'error',
            });
            return;
        }

        setIsLoading(true);

        try {
            const response = await fetch('/api/verify-code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken,
                },
                body: JSON.stringify(codeForm.data),
            });

            const data = await response.json();

            if (!response.ok) {
                addToast({
                    message: data.message || 'Error al verificar el código',
                    type: 'error',
                });
            } else {
                addToast({
                    message: data.message || 'Código verificado correctamente',
                    type: 'success',
                });
                setUserEmail(codeForm.data.email);
                setOtpValues(['', '', '', '', '', '']); // Reset OTP
                setStep('password');
                passwordForm.setData({
                    email: codeForm.data.email,
                    password: '',
                    password_confirmation: '',
                });
            }
        } catch {
            addToast({
                message: 'Ocurrió un error al verificar el código',
                type: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleSetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const response = await fetch('/api/set-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-Token': csrfToken,
                },
                body: JSON.stringify(passwordForm.data),
            });

            const data = await response.json();

            if (!response.ok) {
                addToast({
                    message: data.message || 'Error al establecer contraseña',
                    type: 'error',
                });
            } else {
                addToast({
                    message:
                        data.message || 'Contraseña establecida correctamente',
                    type: 'success',
                });
                setStep('confirmation');
            }
        } catch {
            addToast({
                message: 'Ocurrió un error al establecer la contraseña',
                type: 'error',
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (step === 'code') {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle>Verificar Correo Electrónico</CardTitle>
                        <CardDescription>
                            Ingresa el código de verificación que fue enviado a
                            tu correo
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleVerifyCode} className="space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Correo Electrónico
                                </label>
                                <Input
                                    type="email"
                                    placeholder="correo@ejemplo.com"
                                    value={codeForm.data.email}
                                    onChange={(e) =>
                                        codeForm.setData(
                                            'email',
                                            e.target.value,
                                        )
                                    }
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Código de Verificación
                                </label>
                                <div className="flex justify-center gap-2">
                                    {otpValues.map((value, index) => (
                                        <Input
                                            key={index}
                                            ref={(el) => {
                                                otpInputs.current[index] = el;
                                            }}
                                            type="text"
                                            inputMode="numeric"
                                            maxLength={1}
                                            value={value}
                                            onChange={(e) =>
                                                handleOtpChange(
                                                    index,
                                                    e.target.value,
                                                )
                                            }
                                            onKeyDown={(e) =>
                                                handleOtpKeyDown(index, e)
                                            }
                                            onPaste={(e) =>
                                                handleOtpPaste(index, e)
                                            }
                                            disabled={isLoading}
                                            className="h-14 w-14 text-center text-xl font-semibold"
                                        />
                                    ))}
                                </div>
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full"
                            >
                                {isLoading
                                    ? 'Verificando...'
                                    : 'Verificar Código'}
                            </Button>

                            <Button
                                type="button"
                                variant="outline"
                                disabled={!canResend || isLoading}
                                onClick={handleResendCode}
                                className="w-full"
                            >
                                {resendCountdown > 0
                                    ? `Reenviar en ${resendCountdown}s`
                                    : 'Reenviar Código'}
                            </Button>
                        </form>

                        <p className="mt-4 text-center text-xs text-muted-foreground">
                            El código expirará en 15 minutos
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (step === 'password') {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                            <CardTitle>Correo Verificado</CardTitle>
                        </div>
                        <CardDescription>
                            Ahora establece tu contraseña para acceder al
                            sistema
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={handleSetPassword}
                            className="space-y-4"
                        >
                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Nueva Contraseña
                                </label>
                                <Input
                                    type="password"
                                    placeholder="Mínimo 8 caracteres"
                                    value={passwordForm.data.password}
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            'password',
                                            e.target.value,
                                        )
                                    }
                                    disabled={isLoading}
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium">
                                    Confirmar Contraseña
                                </label>
                                <Input
                                    type="password"
                                    placeholder="Confirma tu contraseña"
                                    value={
                                        passwordForm.data.password_confirmation
                                    }
                                    onChange={(e) =>
                                        passwordForm.setData(
                                            'password_confirmation',
                                            e.target.value,
                                        )
                                    }
                                    disabled={isLoading}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full"
                            >
                                {isLoading
                                    ? 'Estableciendo contraseña...'
                                    : 'Establecer Contraseña'}
                            </Button>
                        </form>

                        <p className="mt-4 text-center text-xs text-muted-foreground">
                            Se enviará un email para confirmar tu acceso
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (step === 'confirmation') {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <Mail className="h-5 w-5 text-blue-600" />
                            <CardTitle>Confirma tu Acceso</CardTitle>
                        </div>
                        <CardDescription>
                            Último paso: verifica tu correo electrónico
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="rounded-lg border border-blue-200 bg-blue-50 p-4">
                            <p className="text-sm text-blue-800">
                                Contraseña establecida correctamente.
                            </p>
                            <p className="mt-2 text-sm text-blue-800">
                                Hemos enviado un correo de confirmación a:
                                <br />
                                <strong>{userEmail}</strong>
                            </p>
                        </div>

                        <div className="space-y-3">
                            <h3 className="font-semibold">Próximos pasos:</h3>
                            <ol className="list-inside list-decimal space-y-2 text-sm text-muted-foreground">
                                <li>
                                    Revisa tu correo (incluyendo la carpeta de
                                    spam)
                                </li>
                                <li>
                                    Haz clic en el botón "Confirmar acceso a
                                    Boviflow"
                                </li>
                                <li>
                                    ¡Listo! Podrás iniciar sesión en el sistema
                                </li>
                            </ol>
                        </div>

                        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                            <p className="text-xs text-amber-800">
                                <strong>Nota:</strong> El enlace de confirmación
                                expira en 24 horas. Si no lo recibes, contacta
                                al administrador.
                            </p>
                        </div>

                        <Button
                            className="w-full"
                            onClick={() => (window.location.href = '/login')}
                        >
                            Ir a Iniciar Sesión
                        </Button>

                        <p className="text-center text-xs text-muted-foreground">
                            Una vez confirmes tu correo, podrás acceder al
                            sistema
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return null;
}
