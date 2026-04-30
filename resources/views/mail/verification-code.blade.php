<!DOCTYPE html>
<html>

<head>
    <meta charset="UTF-8">
    <title>Código de verificación</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            line-height: 1.6;
            color: #333;
        }

        .container {
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
        }

        .header {
            background-color: #f5f5f5;
            padding: 20px;
            text-align: center;
        }

        .content {
            padding: 20px;
        }

        .code-box {
            background-color: #f0f0f0;
            border: 1px solid #ddd;
            padding: 15px;
            text-align: center;
            font-size: 24px;
            font-weight: bold;
            letter-spacing: 2px;
            margin: 20px 0;
            font-family: monospace;
        }

        .footer {
            background-color: #f5f5f5;
            padding: 15px;
            text-align: center;
            font-size: 12px;
            color: #666;
        }

        .list {
            padding-left: 20px;
        }

        .list li {
            margin: 8px 0;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <h1>Bienvenido a Boviflow</h1>
        </div>

        <div class="content">
            <p>Hola <strong>{{ $userName }}</strong>,</p>

            <p>Gracias por registrarte en <strong>Boviflow</strong>. Para completar tu registro y verificar tu correo electrónico, utiliza el siguiente código:</p>

            <div class="code-box">{{ $code }}</div>

            <h3>Instrucciones:</h3>
            <ol class="list">
                <li>Ve a la página de verificación</li>
                <li>Ingresa el código: <strong>{{ $code }}</strong></li>
                <li>Establece tu contraseña</li>
                <li>¡Listo! Ya podrás acceder a tu cuenta</li>
            </ol>

            <p><strong>Nota:</strong> Este código expirará en 15 minutos ({{ $expiresAt }})</p>

            <p>Si no solicitaste este código, por favor ignora este mensaje.</p>

            <p>Gracias,<br>El equipo de Boviflow</p>
        </div>

        <div class="footer">
            <p>&copy; 2026 Boviflow. Todos los derechos reservados.</p>
        </div>
    </div>
</body>

</html>