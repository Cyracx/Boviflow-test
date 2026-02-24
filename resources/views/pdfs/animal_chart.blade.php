<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Ficha Individual {{ $animal->ear_number }}</title>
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
        .animal-info {
            margin-bottom: 25px;
            background: #f5f5f5;
            padding: 15px;
            border-left: 4px solid #2d5016;
        }
        .info-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 15px;
        }
        .info-item {
            margin-bottom: 10px;
        }
        .info-label {
            font-weight: bold;
            color: #2d5016;
            font-size: 12px;
            text-transform: uppercase;
        }
        .info-value {
            font-size: 14px;
            margin: 3px 0 0 0;
        }
        .section-title {
            font-size: 16px;
            font-weight: bold;
            color: #fff;
            background: #2d5016;
            padding: 10px;
            margin-top: 25px;
            margin-bottom: 15px;
        }
        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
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
        .summary-box {
            background: #e8f0df;
            padding: 15px;
            margin: 15px 0;
            border-radius: 4px;
            border-left: 4px solid #2d5016;
        }
        .summary-item {
            display: inline-block;
            margin-right: 30px;
            margin-bottom: 10px;
        }
        .summary-label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
        }
        .summary-value {
            font-size: 18px;
            font-weight: bold;
            color: #2d5016;
        }
        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 11px;
            color: #999;
        }
        .status-active {
            color: #28a745;
            font-weight: bold;
        }
        .status-inactive {
            color: #dc3545;
            font-weight: bold;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>INDIVIDUAL ANIMAL RECORD</h1>
        <p>Livestock Control System</p>
    </div>

    <div class="animal-info">
        <div class="info-grid">
            <div class="info-item">
                <div class="info-label">Ear Number</div>
                <div class="info-value"><strong>{{ $animal->ear_number }}</strong></div>
            </div>
            <div class="info-item">
                <div class="info-label">Sex</div>
                <div class="info-value">{{ ucfirst($animal->sex) }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Birth Date</div>
                <div class="info-value">{{ $animal->birth_date ? $animal->birth_date->format('d/m/Y') : 'N/A' }}</div>
            </div>
            <div class="info-item">
                <div class="info-label">Status</div>
                <div class="info-value">
                    <span class="status-{{ $animal->status === 'active' ? 'active' : 'inactive' }}">
                        {{ ucfirst($animal->status) }}
                    </span>
                </div>
            </div>
            @if($animal->mating_date)
            <div class="info-item">
                <div class="info-label">Mating Date</div>
                <div class="info-value">{{ $animal->mating_date->format('d/m/Y') }}</div>
            </div>
            @endif
            @if($animal->insemination_date)
            <div class="info-item">
                <div class="info-label">Insemination Date</div>
                <div class="info-value">{{ $animal->insemination_date->format('d/m/Y') }}</div>
            </div>
            @endif
            @if($animal->calving_date)
            <div class="info-item">
                <div class="info-label">Calving Date</div>
                <div class="info-value">{{ $animal->calving_date->format('d/m/Y') }}</div>
            </div>
            @endif
        </div>
    </div>

    <div class="section-title">WEIGHT HISTORY</div>
    <div class="summary-box">
        <div class="summary-item">
            <div class="summary-label">Birth Weight</div>
            <div class="summary-value">{{ $weightHistory['birth'] ?? 'N/A' }} kg</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Weaning Weight</div>
            <div class="summary-value">{{ $weightHistory['weaning'] ?? 'N/A' }} kg</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">One Year Weight</div>
            <div class="summary-value">{{ $weightHistory['one_year'] ?? 'N/A' }} kg</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Current Weight</div>
            <div class="summary-value">{{ $weightHistory['current'] ?? 'N/A' }} kg</div>
        </div>
        @if($animal->daily_weight_gain)
        <div class="summary-item">
            <div class="summary-label">Daily Gain</div>
            <div class="summary-value">{{ number_format($animal->daily_weight_gain, 2) }} kg/día</div>
        </div>
        @endif
    </div>

    @if($animal->healthRecords->count() > 0)
    <div class="section-title">MEDICAL HISTORY</div>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Type</th>
                <th>Medication</th>
                <th>Next Dose</th>
                <th>Cost</th>
                <th>Notes</th>
            </tr>
        </thead>
        <tbody>
            @foreach($animal->healthRecords as $record)
            <tr>
                <td>{{ $record->record_date->format('d/m/Y') }}</td>
                <td>{{ ucfirst($record->type) }}</td>
                <td>{{ $record->medication_name }}</td>
                <td>
                    @if($record->next_dose_date)
                        {{ $record->next_dose_date->format('d/m/Y') }}
                    @else
                        -
                    @endif
                </td>
                <td>${{ number_format($record->cost, 2) }}</td>
                <td>{{ $record->notes ?? '-' }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    @if($animal->feedRecords->count() > 0)
    <div class="section-title">FEEDING HISTORY</div>
    <table>
        <thead>
            <tr>
                <th>Date</th>
                <th>Feed Type</th>
                <th>Quantity (kg)</th>
                <th>Cost</th>
            </tr>
        </thead>
        <tbody>
            @foreach($animal->feedRecords->take(30) as $record)
            <tr>
                <td>{{ $record->record_date->format('d/m/Y') }}</td>
                <td>{{ $record->feed_type }}</td>
                <td>{{ number_format($record->quantity_kg, 2) }}</td>
                <td>${{ number_format($record->cost, 2) }}</td>
            </tr>
            @endforeach
        </tbody>
    </table>
    @endif

    <div class="section-title">COST SUMMARY</div>
    <div class="summary-box">
        <div class="summary-item">
            <div class="summary-label">Medical Expenses</div>
            <div class="summary-value">${{ number_format($totalHealthCost, 2) }}</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Feed Expenses</div>
            <div class="summary-value">${{ number_format($totalFeedCost, 2) }}</div>
        </div>
        <div class="summary-item">
            <div class="summary-label">Total Cost</div>
            <div class="summary-value" style="color: #dc3545;">${{ number_format($totalCost, 2) }}</div>
        </div>
    </div>

    <div class="footer">
        <p>Document automatically generated by Livestock Control System</p>
        <p>{{ now()->format('d/m/Y H:i') }}</p>
    </div>
</body>
</html>
