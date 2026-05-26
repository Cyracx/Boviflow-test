<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Health Inventory</title>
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

        .alert-box {
            border: 2px solid #000;
            padding: 15px;
            margin-bottom: 30px;
        }

        .alert-title {
            font-weight: bold;
            text-transform: uppercase;
            margin-bottom: 10px;
            font-size: 10pt;
            color: #000;
            letter-spacing: 0.5px;
        }

        .alert-list {
            margin: 0;
            padding-left: 20px;
            font-size: 9pt;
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
            margin-bottom: 40px;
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
            letter-spacing: 0.5px;
            border: 1px solid #111827;
        }

        .badge-urgent {
            background: #111827;
            color: #fff;
        }

        .badge-soon {
            background: #f3f4f6;
            color: #111827;
        }

        .medication-block {
            margin-bottom: 20px;
            font-size: 9pt;
        }

        .medication-header {
            font-weight: bold;
            border-bottom: 1px dashed #e5e7eb;
            padding-bottom: 5px;
            margin-bottom: 5px;
            text-transform: uppercase;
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
        <h1 class="report-title">Health Inventory</h1>
        <p class="report-subtitle">Vaccination Control & Protocols</p>
        <p style="font-size: 9pt; color: #6b7280; margin-top: 15px;">Generated: {{ $generatedAt->format('d/m/Y H:i') }}</p>
    </div>

    @if($urgentVaccines->count() > 0)
    <div class="alert-box">
        <div class="alert-title">Critical Action Required (7-Day Window)</div>
        <ul class="alert-list">
            @foreach($urgentVaccines as $vaccine)
            @if($vaccine->next_dose_date)
            <li>
                <strong>Arete: {{ $vaccine->animal?->ear_number ?? 'Unknown' }} ({{ $vaccine->animal?->breed ?? 'Unknown' }})</strong> —
                {{ $vaccine->medication_name }}
                (Scheduled: {{ $vaccine->next_dose_date->format('d/m/Y') }})
            </li>
            @endif
            @endforeach
        </ul>
    </div>
    @endif

    <h2 class="section-title">Pending Boosters (90 Days)</h2>
    @if($pendingVaccines->count() > 0)
    <table class="data-table">
        <thead>
            <tr>
                <th>Arete</th>
                <th>Breed</th>
                <th>Medication</th>
                <th>Type</th>
                <th>Next Dose</th>
                <th>Days Remaining</th>
                <th>Status</th>
                <th>Notes</th>
            </tr>
        </thead>
        <tbody>
            @foreach($pendingVaccines as $vaccine)
            @if($vaccine->next_dose_date)
            @php $daysRemaining = $vaccine->next_dose_date->diffInDays($generatedAt); @endphp
            <tr>
                <td><strong>{{ $vaccine->animal?->ear_number ?? 'Unknown' }}</strong></td>
                <td>{{ $vaccine->animal?->breed ?? '—' }}</td>
                <td>{{ $vaccine->medication_name }}</td>
                <td>{{ ucfirst($vaccine->type) }}</td>
                <td>{{ $vaccine->next_dose_date->format('d/m/Y') }}</td>
                <td>{{ $daysRemaining }}</td>
                <td>
                    @if($vaccine->next_dose_date <= $generatedAt->clone()->addDays(7))
                        <span class="badge badge-urgent">Urgent</span>
                        @elseif($vaccine->next_dose_date <= $generatedAt->clone()->addDays(30))
                            <span class="badge badge-soon">Next Month</span>
                            @else
                            Scheduled
                            @endif
                </td>
                <td>{{ $vaccine->notes ?? '--' }}</td>
            </tr>
            @endif
            @endforeach
        </tbody>
    </table>
    @else
    <p style="font-size: 9pt; color: #6b7280; font-style: italic; margin-bottom: 40px;">No pending schedules found for the next 90 days.</p>
    @endif

    @if($groupedByMedication->count() > 0)
    <h2 class="section-title">Aggregated Inventory Requirements</h2>
    @foreach($groupedByMedication as $medication => $data)
    <div class="medication-block">
        <div class="medication-header">
            {{ $medication }} &mdash; Total Target: {{ $data['count'] }} Unit(s)
        </div>
        <div style="padding-left: 10px; color: #374151;">
            Window: {{ $data['earliest_date']->format('d/m/Y') }} to {{ $data['latest_date']->format('d/m/Y') }}<br>
            Targets ID:
            @foreach($data['records'] as $record)
            {{ $record->animal?->ear_number ?? 'Unknown' }}@if(!$loop->last), @endif
            @endforeach
        </div>
    </div>
    @endforeach
    @endif

    <div class="footer">
        Confidential Document - Boviflow Systems
    </div>
</body>

</html>
