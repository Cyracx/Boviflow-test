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
            color:
            background-color:
            margin: 0;
            padding: 0;
        }

        .container {
            max-width: 600px;
            margin: 20px auto;
            background-color:
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
            overflow: hidden;
        }

        .header {
            background-color:
            color:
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
            color:
        }

        .section {
            margin-bottom: 25px;
        }

        .section-title {
            font-size: 16px;
            font-weight: 600;
            color:
            border-bottom: 2px solid
            padding-bottom: 8px;
            margin-bottom: 15px;
        }

        .stat-row {
            display: flex;
            justify-content: space-between;
            padding: 12px 0;
            border-bottom: 1px solid
        }

        .stat-row:last-child {
            border-bottom: none;
        }

        .stat-label {
            color:
            font-size: 14px;
        }

        .stat-value {
            font-weight: 600;
            color:
            font-size: 18px;
        }

        .stat-value.critical {
            color:
        }

        .stat-value.warning {
            color:
        }

        .stat-value.success {
            color:
        }

        .alert-box {
            background-color:
            border-left: 4px solid
            padding: 12px;
            margin: 10px 0;
            border-radius: 4px;
            font-size: 13px;
        }

        .alert-box.critical {
            background-color:
            border-left-color:
        }

        .alert-box.success {
            background-color:
            border-left-color:
        }

        .footer {
            background-color:
            padding: 20px;
            text-align: center;
            border-top: 1px solid
            font-size: 12px;
            color:
        }

        .footer a {
            color:
            text-decoration: none;
        }

        .button {
            display: inline-block;
            background-color:
            color:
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

        <div class="header">
            <h1>BoviFlow</h1>
            <p>Resumen Semanal de Tu Hato</p>
        </div>


        <div class="content">
            <div class="greeting">
                Hola {{ $user->name }},
            </div>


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
                        <li>Animal
                        @endforeach
                    </ul>
                </div>
                @endif
            </div>
            @endif


            @if ($expectedCalvings > 0)
            <div class="section">
                <div class="section-title">Partos Esperados</div>

                <div class="alert-box success">
                    Se esperan <strong>{{ $expectedCalvings }}</strong> {{ $expectedCalvings === 1 ? 'parto' : 'partos' }} en los próximos 30 días
                </div>
            </div>
            @endif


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


            <div style="text-align: center; margin-top: 30px;">
                <a href="{{ config('app.url') }}/dashboard" class="button">Ver Dashboard Completo</a>
            </div>

            <p style="font-size: 13px; color: #999; margin-top: 25px; text-align: center;">
                Este es un resumen automático generado cada lunes a las 7:00 AM.
            </p>
        </div>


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