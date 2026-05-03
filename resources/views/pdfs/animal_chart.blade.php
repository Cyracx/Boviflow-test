<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Record {{ $animal->ear_number }}</title>
    <style>
        body {
            font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
            font-size: 10pt;
            color: #111827;
            margin: 0;
            padding: 20px;
            line-height: 1.4;
        }

        .header {
            width: 100%;
            border-bottom: 2px solid #111827;
            padding-bottom: 15px;
            margin-bottom: 30px;
        }

        .report-title {
            font-size: 20pt;
            font-weight: bold;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin: 0;
            color: #000;
        }

        .report-subtitle {
            font-size: 11pt;
            color: #4b5563;
            margin: 5px 0 0 0;
        }

        .layout-table {
            width: 100%;
            margin-bottom: 30px;
            border-collapse: collapse;
        }

        .layout-table td {
            vertical-align: top;
            width: 50%;
        }

        .layout-table td:first-child {
            padding-right: 20px;
        }

        .kv-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 9pt;
        }

        .kv-table td {
            padding: 6px 0;
            border-bottom: 1px dashed #e5e7eb;
        }

        .kv-label {
            font-weight: bold;
            color: #6b7280;
            text-transform: uppercase;
            font-size: 8pt;
            width: 45%;
        }

        .kv-value {
            color: #000;
            font-weight: bold;
        }

        .section-title {
            font-size: 10pt;
            font-weight: bold;
            text-transform: uppercase;
            border-bottom: 1px solid #000;
            padding-bottom: 5px;
            margin: 0 0 15px 0;
            letter-spacing: 0.5px;
        }

        .data-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
            font-size: 9pt;
        }

        .data-table th {
            border-bottom: 2px solid #111827;
            padding: 8px 5px;
            text-align: left;
            font-weight: bold;
            text-transform: uppercase;
            font-size: 8pt;
            color: #000;
        }

        .data-table td {
            border-bottom: 1px solid #e5e7eb;
            padding: 8px 5px;
            vertical-align: top;
        }

        .badge {
            display: inline-block;
            padding: 2px 6px;
            font-size: 7pt;
            font-weight: bold;
            text-transform: uppercase;
            border: 1px solid #111827;
        }

        .text-right {
            text-align: right !important;
        }

        .footer {
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
            font-size: 8pt;
            color: #6b7280;
            text-align: left;
            margin-top: 40px;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1 class="report-title">Ficha del animal: {{ $animal->ear_number }}</h1>
        <p class="report-subtitle">Perfil e historial individual</p>
    </div>

    <table class="layout-table">
        <tr>
            <td>
                <h2 class="section-title">Identidad del animal</h2>
                <table class="kv-table">
                    <tr>
                        <td class="kv-label">Arete</td>
                        <td class="kv-value">{{ $animal->ear_number }}</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Raza</td>
                        <td class="kv-value">{{ $animal->breed ?? '--' }}</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Sexo</td>
                        <td class="kv-value">{{ $animal->sex === 'M' ? 'Macho' : 'Hembra' }}</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Fecha de Nacimiento</td>
                        <td class="kv-value">{{ $animal->birth_date ? $animal->birth_date->format('d/m/Y') : '--' }}</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Estado</td>
                        <td class="kv-value">
                            <span class="badge">
                                @php
                                $statusMap = ['active' => 'Activo', 'sold' => 'Vendido', 'deceased' => 'Fallecido'];
                                @endphp
                                {{ $statusMap[$animal->status] ?? $animal->status }}
                            </span>
                        </td>
                    </tr>
                    @if($animal->entry_date)
                    <tr>
                        <td class="kv-label">Entrada a la Granja</td>
                        <td class="kv-value">{{ $animal->entry_date->format('d/m/Y') }}</td>
                    </tr>
                    @endif
                    @if($animal->mating_date)
                    <tr>
                        <td class="kv-label">Fecha de Apareamiento</td>
                        <td class="kv-value">{{ $animal->mating_date->format('d/m/Y') }}</td>
                    </tr>
                    @endif
                    @if($animal->calving_date)
                    <tr>
                        <td class="kv-label">Fecha de Parto</td>
                        <td class="kv-value">{{ $animal->calving_date->format('d/m/Y') }}</td>
                    </tr>
                    @endif
                </table>
            </td>
            <td>
                <h2 class="section-title">Métricas e inversión</h2>
                <table class="kv-table">
                    <tr>
                        <td class="kv-label">Peso Actual</td>
                        <td class="kv-value">{{ $weightHistory['current'] ?? '--' }} kg</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Peso al Nacer</td>
                        <td class="kv-value">{{ $weightHistory['birth'] ?? '--' }} kg</td>
                    </tr>
                    @if($animal->daily_weight_gain)
                    <tr>
                        <td class="kv-label">Ganancia Diaria Promedio</td>
                        <td class="kv-value">{{ number_format($animal->daily_weight_gain, 2) }} kg/día</td>
                    </tr>
                    @endif
                    <tr>
                        <td class="kv-label">Inversión en salud</td>
                        <td class="kv-value">${{ number_format($totalHealthCost, 2) }} MXN</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Inversión en alimentación</td>
                        <td class="kv-value">${{ number_format($totalFeedCost, 2) }} MXN</td>
                    </tr>
                    <tr>
                        <td class="kv-label">Inversión total</td>
                        <td class="kv-value"><strong>${{ number_format($totalCost, 2) }} MXN</strong></td>
                    </tr>
                </table>
            </td>
        </tr>
    </table>

    @if($animal->healthRecords->count() > 0)
    <h2 class="section-title">Historial médico</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Fecha</th>
                <th>Protocolo</th>
                <th>Medicamento</th>
                <th>Próxima Dosis</th>
                <th class="text-right">Costo</th>
            </tr>
        </thead>
        <tbody>
            @foreach($animal->healthRecords as $record)
            <tr>
                <td>{{ $record->record_date->format('d/m/Y') }}</td>
                <td>
                    @php
                    $typeMap = ['vaccine' => 'Vacuna', 'vaccination' => 'Vacunación', 'antibiotic' => 'Antibiótico', 'dewormer' => 'Desparasitante', 'treatment' => 'Tratamiento'];
                    @endphp
                    {{ $typeMap[$record->type] ?? ucfirst($record->type) }}
                </td>
                <td>{{ $record->medication_name }}</td>
                <td>{{ $record->next_dose_date ? $record->next_dose_date->format('d/m/Y') : '--' }}</td>
                <td class="text-right">${{ number_format($record->cost, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    @if($animal->feedRecords->count() > 0)
    <h2 class="section-title">Historial de alimentación (Últimos 30 registros)</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Fecha</th>
                <th>Tipo de Alimento</th>
                <th class="text-right">Cantidad (kg)</th>
                <th class="text-right">Costo</th>
            </tr>
        </thead>
        <tbody>
            @foreach($animal->feedRecords->take(30) as $record)
            <tr>
                <td>{{ $record->record_date->format('d/m/Y') }}</td>
                <td>{{ $record->feed_type }}</td>
                <td class="text-right">{{ number_format($record->quantity_kg, 2) }}</td>
                <td class="text-right">${{ number_format($record->cost, 2) }} MXN</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    <div class="footer">
        Generado: {{ now()->format('d/m/Y H:i') }} | Boviflow
    </div>
</body>

</html>