<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resumen semanal - BoviFlow</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            background-color: #f4f4f4;
            margin: 0;
            padding: 0;
        }

        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color: #ffffff;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }

        .header {
            background-color: #2c5aa0;
            color: #ffffff;
            padding: 30px 20px;
            text-align: center;
        }

        .header h1 {
            margin: 0;
            font-size: 24px;
        }

        .header p {
            margin: 5px 0 0 0;
            font-size: 14px;
            opacity: 0.9;
        }

        .content {
            padding: 30px 20px;
        }

        .greeting {
            font-size: 16px;
            margin-bottom: 25px;
            color: #333;
        }

        .section {
            margin-bottom: 25px;
        }

        .section-title {
            font-size: 16px;
            font-weight: 600;
            color: #2c5aa0;
            border-bottom: 2px solid #e0e0e0;
            padding-bottom: 8px;
            margin-bottom: 15px;
        }

        .stat-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid #f0f0f0;
        }

        .stat-row:last-child {
            border-bottom: none;
        }

        .stat-label {
            color: #666;
            font-size: 14px;
        }

        .stat-value {
            font-weight: 600;
            color: #2c5aa0;
            font-size: 18px;
        }

        .stat-value.critical {
            color: #d32f2f;
        }

        .stat-value.warning {
            color: #f57c00;
        }

        .stat-value.success {
            color: #388e3c;
        }

        .alert-box {
            background-color: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 12px;
            margin: 10px 0;
            border-radius: 4px;
            font-size: 13px;
        }

        .alert-box.critical {
            background-color: #f8d7da;
            border-left-color: #dc3545;
        }

        .alert-box.success {
            background-color: #d4edda;
            border-left-color: #28a745;
        }

        .footer {
            background-color: #f9f9f9;
            padding: 20px;
            text-align: center;
            border-top: 1px solid #e0e0e0;
            font-size: 12px;
            color: #999;
        }

        .footer a {
            color: #2c5aa0;
            text-decoration: none;
        }

        .button {
            display: inline-block;
            background-color: #2c5aa0;
            color: #ffffff;
            padding: 10px 20px;
            border-radius: 4px;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
            margin-top: 15px;
        }
    </style>
</head>

<body>
    <div class="container">
        <!-- Header -->
        <div class="header">
            <h1>BoviFlow</h1>
            <p>Resumen Semanal de Tu Hato</p>
        </div>

        <!-- Content -->
        <div class="content">
            <div class="greeting">
                Hola {{ $user->name }},
            </div>

            <!-- Overview Section -->
            <div class="section">
                <div class="section-title">Resumen General</div>

                <div class="stat-row">
                    <span class="stat-label">Total de animales activos</span>
                    <span class="stat-value">{{ $totalAnimals }}</span>
                </div>

                <div class="stat-row">
                    <span class="stat-label">Gasto semanal</span>
                    <span class="stat-value">${{ number_format($weeklySpending, 0) }} MXN</span>
                </div>
            </div>

            <!-- Vaccinations Section -->
            @if ($pendingVaccines > 0)
            <div class="section">
                <div class="section-title">Vacunas Pendientes Esta Semana</div>

                <div class="alert-box warning">
                    Hay <strong>{{ $pendingVaccines }}</strong> {{ $pendingVaccines === 1 ? 'vacuna pendiente' : 'vacunas pendientes' }} esta semana
                </div>

                @if (!empty($upcomingVaccines))
                <div style="margin-top: 10px; font-size: 13px;">
                    <strong>Detalles:</strong>
                    <ul style="margin: 8px 0; padding-left: 20px;">
                        @foreach ($upcomingVaccines as $vaccine)
                        <li>Animal #{{ $vaccine['animal'] }}: {{ $vaccine['count'] }} {{ $vaccine['count'] === 1 ? 'dosis' : 'dosis' }}</li>
                        @endforeach
                    </ul>
                </div>
                @endif
            </div>
            @endif

            <!-- Calvings Section -->
            @if ($expectedCalvings > 0)
            <div class="section">
                <div class="section-title">Partos Esperados</div>

                <div class="alert-box success">
                    Se esperan <strong>{{ $expectedCalvings }}</strong> {{ $expectedCalvings === 1 ? 'parto' : 'partos' }} en los próximos 30 días
                </div>
            </div>
            @endif

            <!-- Low Performance Section -->
            @if ($lowPerformers > 0)
            <div class="section">
                <div class="section-title">Animales Bajo Rendimiento</div>

                <div class="alert-box critical">
                    <strong>{{ $lowPerformers }}</strong> {{ $lowPerformers === 1 ? 'animal requiere' : 'animales requieren' }} atención inmediata (Salud Score &lt; 60)
                </div>

                <p style="font-size: 13px; color: #666; margin-top: 10px;">
                    Accede a BoviFlow para ver los detalles y tomar las acciones necesarias.
                </p>
            </div>
            @endif

            <!-- Call to Action -->
            <div style="text-align: center; margin-top: 30px;">
                <a href="{{ config('app.url') }}/dashboard" class="button">Ver Dashboard Completo</a>
            </div>

            <p style="font-size: 13px; color: #999; margin-top: 25px; text-align: center;">
                Este es un resumen automático generado cada lunes a las 7:00 AM.
            </p>
        </div>

        <!-- Footer -->
        <div class="footer">
            <p>
                BoviFlow - Sistema Inteligente de Gestión Ganadera
                <br>
                <a href="{{ config('app.url') }}">Visita nuestra plataforma</a>
            </p>
        </div>
    </div>
</body>

</html>