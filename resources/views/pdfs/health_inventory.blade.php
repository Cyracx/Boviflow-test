<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Health Inventory</title>
    <style>
        body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #333;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 3px solid #2d5016;
            padding-bottom: 15px;
        }
        .header h1 {
            margin: 0;
            color: #2d5016;
            font-size: 28px;
        }
        .header p {
            margin: 5px 0;
            color: #666;
        }
        .alert-box {
            background: #fff3cd;
            border-left: 4px solid #ffc107;
            padding: 15px;
            margin-bottom: 20px;
            border-radius: 4px;
        }
        .alert-title {
            font-weight: bold;
            color: #856404;
            margin-bottom: 8px;
        }
        .alert-content {
            color: #856404;
            font-size: 13px;
        }
        .section-title {
            font-size: 16px;
            font-weight: bold;
            color: #fff;
            background: #2d5016;
            padding: 10px;
            margin-top: 20px;
            margin-bottom: 15px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
            font-size: 12px;
        }
        th {
            background: #e8f0df;
            color: #2d5016;
            padding: 10px;
            text-align: left;
            font-weight: bold;
            border-bottom: 2px solid #2d5016;
        }
        td {
            padding: 8px;
            border-bottom: 1px solid #ddd;
        }
        tr:nth-child(even) {
            background: #f9f9f9;
        }
        .text-center {
            text-align: center;
        }
        .text-right {
            text-align: right;
        }
        .urgent {
            background: #ffebee !important;
            color: #c62828;
            font-weight: bold;
        }
        .status-urgent {
            background: #d32f2f;
            color: white;
            padding: 3px 8px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
        }
        .status-soon {
            background: #fbc02d;
            color: #333;
            padding: 3px 8px;
            border-radius: 3px;
            font-size: 11px;
            font-weight: bold;
        }
        .medication-group {
            background: #f5f5f5;
            padding: 10px;
            margin: 10px 0;
            border-left: 4px solid #2d5016;
        }
        .medication-header {
            font-weight: bold;
            color: #2d5016;
            margin-bottom: 8px;
            padding-bottom: 8px;
            border-bottom: 1px solid #2d5016;
        }
        .animals-list {
            font-size: 12px;
            line-height: 1.6;
        }
        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 11px;
            color: #999;
        }
        .no-data {
            text-align: center;
            padding: 20px;
            color: #999;
            font-style: italic;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>HEALTH INVENTORY</h1>
        <p>Vaccine Control and Pending Boosters</p>
    </div>

    @if($urgentVaccines->count() > 0)
    <div class="alert-box">
        <div class="alert-title">⚠️ CRITICAL ALERTS - Upcoming Vaccines (Next 7 days)</div>
        <div class="alert-content">
            <strong>{{ $urgentVaccines->count() }} pending records requiring immediate attention:</strong>
            <ul style="margin: 8px 0;">
                @foreach($urgentVaccines as $vaccine)
                @if($vaccine->next_dose_date)
                <li>
                    <strong>{{ $vaccine->animal->ear_number }}</strong> - 
                    {{ $vaccine->medication_name }} 
                    ({{ $vaccine->next_dose_date->format('d/m/Y') }})
                </li>
                @endif
                @endforeach
            </ul>
        </div>
    </div>
    @endif

    <div class="section-title">VACCINES AND PENDING BOOSTERS - NEXT 3 MONTHS</div>

    @if($pendingVaccines->count() > 0)
    <table>
        <thead>
            <tr>
                <th>Animal (Ear Number)</th>
                <th>Medication/Vaccine</th>
                <th>Record Type</th>
                <th>Next Dose Date</th>
                <th>Days Remaining</th>
                <th>Status</th>
                <th>Notes</th>
            </tr>
        </thead>
        <tbody>
            @foreach($pendingVaccines as $vaccine)
            @if($vaccine->next_dose_date)
            <tr class="{{ $vaccine->next_dose_date <= $generatedAt->clone()->addDays(7) ? 'urgent' : '' }}">
                <td><strong>{{ $vaccine->animal->ear_number }}</strong></td>
                <td>{{ $vaccine->medication_name }}</td>
                <td>{{ ucfirst($vaccine->type) }}</td>
                <td>{{ $vaccine->next_dose_date->format('d/m/Y') }}</td>
                <td class="text-right">
                    @php
                        $daysRemaining = $vaccine->next_dose_date->diffInDays($generatedAt);
                    @endphp
                    {{ $daysRemaining }}
                </td>
                <td class="text-center">
                    @if($vaccine->next_dose_date <= $generatedAt->clone()->addDays(7))
                        <span class="status-urgent">URGENT</span>
                    @elseif($vaccine->next_dose_date <= $generatedAt->clone()->addDays(30))
                        <span class="status-soon">NEXT MONTH</span>
                    @else
                        Scheduled
                    @endif
                </td>
                <td>{{ $vaccine->notes ?? '-' }}</td>
            </tr>
            @endif
            @endforeach
        </tbody>
    </table>
    @else
    <div class="no-data">
        No vaccines pending for the next 3 months. Excellent sanitary control!
    </div>
    @endif

    @if($groupedByMedication->count() > 0)
    <div class="section-title">SUMMARY BY MEDICATION/VACCINE</div>
    
    @foreach($groupedByMedication as $medication => $data)
    <div class="medication-group">
        <div class="medication-header">
            {{ $medication }}
            <span style="float: right; font-weight: normal;">{{ $data['count'] }} animal{{ $data['count'] != 1 ? 's' : '' }}</span>
        </div>
        <div class="animals-list">
            <strong>Application Period:</strong> {{ $data['earliest_date']->format('d/m/Y') }} - {{ $data['latest_date']->format('d/m/Y') }}<br>
            <strong>Animals to Vaccinate:</strong>
            @foreach($data['records'] as $record)
                <br>• {{ $record->animal->ear_number }}  ({{ $record->next_dose_date->format('d/m/Y') }})
            @endforeach
        </div>
    </div>
    @endforeach
    @endif

    <div class="section-title">RECOMMENDATIONS</div>
    <div style="background: #f5f5f5; padding: 15px; border-left: 4px solid #2d5016; margin: 15px 0;">
        <ul style="margin: 0; padding-left: 20px;">
            <li>Verify availability of medications and vaccines in storage</li>
            <li>Coordinate with veterinary health personnel to schedule applications</li>
            <li>Maintain detailed record of each application performed</li>
            <li>Review this inventory weekly for updates</li>
            <li>Report any issues with vaccine application to the administrator</li>
        </ul>
    </div>

    <div style="margin-top: 20px; padding: 15px; background: #e8f0df; border-radius: 4px;">
        <p style="margin: 0; font-size: 13px;">
            <strong>Total Animals in Vaccination Program:</strong> {{ $pendingVaccines->unique('animal_id')->count() }}<br>
            <strong>Total Pending Doses:</strong> {{ $pendingVaccines->count() }}<br>
            <strong>Different Medications:</strong> {{ $groupedByMedication->count() }}
        </p>
    </div>

    <div class="footer">
        <p>Document automatically generated by Livestock Control System</p>
        <p>{{ $generatedAt->format('d/m/Y H:i') }}</p>
    </div>
</body>
</html>
