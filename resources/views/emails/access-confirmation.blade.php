<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Confirma tu acceso a Boviflow</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
            line-height: 1.6;
            color: #374151;
            background-color: #ffffff;
        }

        .container {
            max-width: 500px;
            margin: 0 auto;
            background: white;
        }

        .header {
            background: #ffffff;
            padding: 32px 24px;
            text-align: center;
            border-bottom: 1px solid #e5e7eb;
        }

        .header h1 {
            font-size: 20px;
            font-weight: 600;
            margin: 0;
            color: #111827;
        }

        .content {
            padding: 32px 24px;
        }

        .greeting {
            font-size: 15px;
            margin-bottom: 16px;
            color: #374151;
            line-height: 1.6;
        }

        .greeting strong {
            color: #111827;
        }

        .description {
            font-size: 14px;
            color: #6b7280;
            margin-bottom: 28px;
            line-height: 1.7;
        }

        .button {
            display: inline-block;
            background: #111827;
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

        .info-box {
            background: #f1f3ff;
            border-left: 4px solid #667eea;
            padding: 20px;
            border-radius: 8px;
            margin: 24px 0;
            font-size: 14px;
            color: #2c3e50;
        }

        .info-box strong {
            color: #667eea;
        }

        .warning {
            background: #fff3e0;
            border-left: 4px solid #ff9800;
            padding: 20px;
            border-radius: 8px;
            margin: 24px 0;
            font-size: 13px;
            color: #6d4c41;
        }

        .warning strong {
            color: #f57c00;
            display: block;
            margin-bottom: 12px;
        }

        .info-box {
            background: #f9fafb;
            border: 1px solid #e5e7eb;
            padding: 16px;
            border-radius: 4px;
            margin: 20px 0;
            font-size: 14px;
            color: #6b7280;
            line-height: 1.6;
        }

        .info-box strong {
            color: #374151;
        }

        .divider {
            height: 1px;
            background: #e5e7eb;
            margin: 28px 0;
        }

        .footer {
            background: #f9fafb;
            padding: 20px 24px;
            border-top: 1px solid #e5e7eb;
            font-size: 12px;
            color: #9ca3af;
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
                Tu contraseña se ha establecido correctamente. Confirma tu acceso haciendo clic en el botón a continuación para completar el proceso de registro.
            </p>

            <div class="button-wrapper">
                <a href="{{ $confirmationLink }}" class="button">
                    Confirmar acceso
                </a>
            </div>

            <div class="info-box">
                <strong>Este enlace es personal y único.</strong> Expira en 24 horas. Solo funciona para confirmar tu acceso a Boviflow.
            </div>

            <p class="description">
                Si no solicitaste este acceso, no hagas clic en el botón de confirmación. Contacta al administrador de Boviflow inmediatamente.
            </p>

            <div class="divider"></div>

            <p class="description">
                Una vez confirmado, podrás iniciar sesión en Boviflow con tu correo y contraseña.
            </p>
        </div>

        <div class="footer">
            <p>&copy; 2026 Boviflow. Todos los derechos reservados.</p>
        </div>
    </div>
</body>

</html>