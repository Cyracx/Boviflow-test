import { CheckCircle, AlertCircle } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from '@/components/ui/card';

interface AccessConfirmationProps {
    status: 'success' | 'invalid';
    message: string;
}

export default function AccessConfirmation({
    status,
    message,
}: AccessConfirmationProps) {
    if (status === 'success') {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background p-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <div className="mb-4 flex justify-center">
                            <CheckCircle className="h-12 w-12 text-green-600" />
                        </div>
                        <CardTitle className="text-center">
                            ¡Acceso Confirmado!
                        </CardTitle>
                        <CardDescription className="text-center">
                            Tu acceso ha sido activado exitosamente.
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <p className="text-center text-sm text-muted-foreground">
                            {message}
                        </p>
                        <p className="text-center text-sm">
                            Ahora puedes iniciar sesión con tu correo y
                            contraseña.
                        </p>
                        <Button
                            onClick={() => {
                                window.location.href = '/login';
                            }}
                            className="w-full"
                        >
                            Ir a iniciar sesión
                        </Button>
                    </CardContent>
                </Card>
            </div>
        );
    }

    // Status: invalid
    return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
            <Card className="w-full max-w-md">
                <CardHeader>
                    <div className="mb-4 flex justify-center">
                        <AlertCircle className="h-12 w-12 text-red-600" />
                    </div>
                    <CardTitle className="text-center text-red-600">
                        Enlace Inválido
                    </CardTitle>
                    <CardDescription className="text-center">
                        No se pudo confirmar tu acceso.
                    </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-center text-sm text-muted-foreground">
                        {message}
                    </p>
                    <p className="text-center text-sm">Posibles razones:</p>
                    <ul className="list-inside list-disc space-y-1 text-sm text-muted-foreground">
                        <li>El enlace ya fue utilizado</li>
                        <li>El enlace ha expirado (24 horas)</li>
                        <li>El enlace es incorrecto</li>
                    </ul>
                    <p className="mt-4 text-center text-sm">
                        Por favor contacta al administrador para obtener un
                        nuevo enlace.
                    </p>
                    <Button
                        onClick={() => {
                            window.location.href = '/login';
                        }}
                        variant="outline"
                        className="w-full"
                    >
                        Volver al inicio de sesión
                    </Button>
                </CardContent>
            </Card>
        </div>
    );
}
