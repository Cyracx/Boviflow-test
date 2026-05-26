<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Verifica tu email en Boviflow</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color:
            background-color:
        }

        .container {
            max-width: 500px;
            margin: 0 auto;
            background: white;
        }

        .header {
            background:
            padding: 32px 24px;
            text-align: center;
            border-bottom: 1px solid
        }

        .header h1 {
            font-size: 20px;
            font-weight: 600;
            margin: 0;
            color:
        }

        .content {
            padding: 32px 24px;
        }

        .greeting {
            font-size: 15px;
            margin-bottom: 16px;
            color:
            line-height: 1.6;
        }

        .greeting strong {
            color:
        }

        .description {
            font-size: 14px;
            color:
            margin-bottom: 28px;
            line-height: 1.7;
        }

        .code-section {
            background:
            border: 1px solid
            padding: 20px;
            border-radius: 6px;
            margin: 28px 0;
            text-align: center;
        }

        .code-label {
            font-size: 12px;
            color:
            margin: 0 0 12px 0;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            font-weight: 500;
        }

        .code-box {
            background: white;
            border: 1px solid
            border-radius: 4px;
            padding: 12px;
            font-size: 28px;
            font-weight: 700;
            letter-spacing: 3px;
            color:
            font-family: 'Monaco', 'Courier New', monospace;
            word-break: break-all;
            user-select: all;
        }

        .button {
            display: inline-block;
            background:
            color: white;
            padding: 12px 32px;
            text-decoration: none;
            border-radius: 4px;
            margin: 24px auto;
            text-align: center;
            font-weight: 500;
            font-size: 14px;
            width: fit-content;
        }

        .button-wrapper {
            text-align: center;
        }

        .info-row {
            font-size: 14px;
            color:
            margin: 16px 0;
            line-height: 1.6;
        }

        .info-row strong {
            color:
        }

        .divider {
            height: 1px;
            background:
            margin: 28px 0;
        }

        .footer {
            background:
            padding: 20px 24px;
            border-top: 1px solid
            font-size: 12px;
            color:
            text-align: center;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>Boviflow</h1>
        </div>

        <div class="content">
            <p class="greeting">Hola <strong>{{ $userName }}</strong>,</p>

            <p class="description">
                Para completar tu registro en Boviflow, necesitas verificar tu correo electrónico. Utiliza el código que se encuentra a continuación.
            </p>

            <div class="code-section">
                <p class="code-label">Tu código de verificación:</p>
                <div class="code-box">{{ $code }}</div>
            </div>

            <div class="button-wrapper">
                <a href="{{ url('/verify-email') }}?email={{ urlencode($email) }}" class="button">
                    Ir a verificar correo
                </a>
            </div>

            <p class="info-row">
                <strong>Instrucciones:</strong>
            </p>
            <p class="description">
                1. Accede a la página de verificación<br>
                2. Ingresa tu correo: {{ $email }}<br>
                3. Copia y pega el código anterior<br>
                4. Establece tu contraseña
            </p>

            <div class="divider"></div>

            <p class="info-row">
                <strong>Este código expirará en 15 minutos.</strong> Si no lo utilizas, podrás solicitar uno nuevo.
            </p>

            <p class="info-row">
                Si no solicitaste este registro, puedes ignorar este correo.
            </p>
        </div>

        <div class="footer">
            <p>&copy; 2026 Boviflow. Todos los derechos reservados.</p>
        </div>
    </div>
</body>

</html>
color:
align-items: flex-start;
}

.steps li:before {
content: counter(step-counter);
counter-increment: step-counter;
background:
color: white;
width: 24px;
height: 24px;
border-radius: 50%;
display: flex;
align-items: center;
justify-content: center;
font-weight: 600;
font-size: 12px;
margin-right: 12px;
flex-shrink: 0;
}

.expire-note {
background:
border-left: 4px solid
padding: 16px;
border-radius: 4px;
margin: 24px 0;
font-size: 13px;
color:
}

.expire-note strong {
color:
}

.security {
background:
border-left: 4px solid
padding: 16px;
border-radius: 4px;
margin: 24px 0;
font-size: 13px;
color:
}

.security strong {
color:
}

.footer {
background:
padding: 24px;
text-align: center;
border-top: 1px solid
font-size: 12px;
color:
}

.footer p {
margin: 0;
}

.footer-links {
margin-top: 12px;
}

.footer-links a {
color:
text-decoration: none;
margin: 0 8px;
font-size: 11px;
}
</style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>Boviflow</h1>
            <p>Gestión Inteligente de Ganado</p>
        </div>

        <div class="content">
            <p class="greeting">Hola <strong>{{ $userName }}</strong>,</p>

            <p class="description">
                Te damos la bienvenida a Boviflow. Para completar tu registro y verificar tu correo electrónico,
                necesitas confirmar tu identidad usando el código que te enviamos.
            </p>

            <div class="code-section">
                <p>Tu código de verificación:</p>
                <div class="code-box">{{ $code }}</div>
            </div>

            <div class="button-wrapper">
                <a href="{{ url('/verify-email') }}?email={{ urlencode($email) }}" class="button">
                    Verificar Correo
                </a>
            </div>

            <div class="steps">
                <h3>Próximos pasos:</h3>
                <ol>
                    <li>Accede a <strong>{{ url('/verify-email') }}</strong></li>
                    <li>Ingresa tu email: <strong>{{ $email }}</strong></li>
                    <li>Copia el código: <strong>{{ $code }}</strong></li>
                    <li>Establece tu contraseña segura</li>
                    <li>¡Confirma tu acceso y listo!</li>
                </ol>
            </div>

            <div class="expire-note">
                <strong>Importante:</strong> Este código expirará en 15 minutos. Si no lo usas, necesitarás solicitar uno nuevo.
            </div>

            <div class="security">
                <strong>Seguridad:</strong> Nunca compartas este código. Boviflow nunca te pedirá que lo envíes por otros medios.
                Si no solicitaste este email, contacta al administrador inmediatamente.
            </div>
        </div>

        <div class="footer">
            <p>&copy; 2026 Boviflow. Todos los derechos reservados.</p>
            <div class="footer-links">
                <a href="#">Centro de ayuda</a> •
                <a href="#">Términos de uso</a> •
                <a href="#">Privacidad</a>
            </div>
        </div>
    </div>
</body>

</html>