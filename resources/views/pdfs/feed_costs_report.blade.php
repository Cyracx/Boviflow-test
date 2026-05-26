<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <title>Supply Costs Report</title>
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

        .meta-table {
            width: 100%;
            margin-top: 15px;
            font-size: 9pt;
            color: #374151;
        }

        .meta-table td {
            padding: 2px 0;
        }

        .metrics-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 35px;
            border-top: 1px solid #111827;
            border-bottom: 1px solid #111827;
        }

        .metrics-table td {
            width: 33.33%;
            padding: 15px;
            text-align: center;
            border-right: 1px solid #e5e7eb;
        }

        .metrics-table td:last-child {
            border-right: none;
        }

        .metric-label {
            font-size: 8pt;
            text-transform: uppercase;
            color: #6b7280;
            font-weight: bold;
            letter-spacing: 0.5px;
        }

        .metric-value {
            font-size: 16pt;
            color: #000;
            margin-top: 5px;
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

        .text-right {
            text-align: right !important;
        }

        .text-center {
            text-align: center !important;
        }

        .total-row td {
            font-weight: bold;
            border-top: 2px solid #111827;
            border-bottom: 2px solid #111827;
            color: #000;
            background-color: #f9fafb;
        }

        .footer {
            border-top: 1px solid #e5e7eb;
            padding-top: 10px;
            font-size: 8pt;
            color: #6b7280;
            text-align: left;
        }
    </style>
</head>

<body>
    <div class="header">
        <h1 class="report-title">Supply Costs Report</h1>
        <p class="report-subtitle">Feed Spending Analysis</p>
        <table class="meta-table">
            <tr>
                <td><strong>Period:</strong> {{ $startDate->format('d/m/Y') }} - {{ $endDate->format('d/m/Y') }}</td>
                <td class="text-right"><strong>Duration:</strong> {{ $period === 'week' ? '1 Week' : ($period === 'month' ? '1 Month' : ($period === 'quarter' ? '1 Quarter' : '1 Year')) }}</td>
            </tr>
            <tr>
                <td><strong>Generation Date:</strong> {{ now()->format('d/m/Y H:i') }}</td>
                <td class="text-right"><strong>System:</strong> Boviflow Core</td>
            </tr>
        </table>
    </div>

    <table class="metrics-table">
        <tr>
            <td>
                <div class="metric-label">Total Cost</div>
                <div class="metric-value">${{ number_format($totalCost, 2) }} MXN</div>
            </td>
            <td>
                <div class="metric-label">Total Quantity</div>
                <div class="metric-value">{{ number_format($totalQuantity, 2) }} kg</div>
            </td>
            <td>
                <div class="metric-label">Average Unit Cost</div>
                <div class="metric-value">${{ number_format($totalCost / max($totalQuantity, 1), 2) }}/kg MXN</div>
            </td>
        </tr>
    </table>

    <h2 class="section-title">Costs By Animal</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Arete</th>
                <th>Breed</th>
                <th>Status / Sex</th>
                <th class="text-right">Records</th>
                <th class="text-right">Quantity (kg)</th>
                <th class="text-right">Cost/kg</th>
                <th class="text-right">Total Cost</th>
                <th class="text-right">% Share</th>
            </tr>
        </thead>
        <tbody>
            @forelse($costsByAnimal as $item)
            @php $animal = $item['animal']; @endphp
            <tr>
                <td><strong>{{ $animal?->ear_number ?? 'Unknown' }}</strong></td>
                <td>{{ $animal?->breed ?? '—' }}</td>
                <td>{{ $animal ? ucfirst($animal->sex) . ' - ' . $animal->status : 'Unknown' }}</td>
                <td class="text-right">{{ $item['records_count'] }}</td>
                <td class="text-right">{{ number_format($item['total_quantity'], 2) }}</td>
                <td class="text-right">${{ number_format($item['average_cost_per_kg'], 2) }}/kg MXN</td>
                <td class="text-right"><strong>${{ number_format($item['total_cost'], 2) }} MXN</strong></td>
                <td class="text-right">{{ $totalCost > 0 ? number_format(($item['total_cost'] / $totalCost) * 100, 1) : '0.0' }}%</td>
            </tr>
            @empty
            <tr>
                <td colspan="8" class="text-center" style="padding: 20px; color: #6b7280;">No feeding records for the selected period</td>
            </tr>
            @endforelse
            @if($costsByAnimal->count() > 0)
            <tr class="total-row">
                <td colspan="3">TOTAL</td>
                <td class="text-right">{{ $costsByAnimal->sum('records_count') }}</td>
                <td class="text-right">{{ number_format($totalQuantity, 2) }}</td>
                <td class="text-right">${{ number_format($totalCost / max($totalQuantity, 1), 2) }} MXN/kg</td>
                <td class="text-right">${{ number_format($totalCost, 2) }} MXN</td>
                <td class="text-right">100.0%</td>
            </tr>
            @endif
        </tbody>
    </table>

    <h2 class="section-title">Analysis By Feed Type</h2>
    <table class="data-table">
        <thead>
            <tr>
                <th>Feed Type</th>
                <th class="text-right">Records</th>
                <th class="text-right">Quantity (kg)</th>
                <th class="text-right">Average Cost/kg</th>
                <th class="text-right">Total Cost</th>
            </tr>
        </thead>
        <tbody>
            @php
            $feedTypes = \App\Models\FeedRecord::with('animal')
            ->whereHas('animal')
            ->where('record_date', '>=', $startDate)
            ->get()
            ->groupBy('feed_type');
            @endphp
            @forelse($feedTypes as $feedType => $records)
            <tr>
                <td><strong>{{ $feedType }}</strong></td>
                <td class="text-right">{{ $records->count() }}</td>
                <td class="text-right">{{ number_format($records->sum('quantity_kg'), 2) }}</td>
                <td class="text-right">${{ number_format($records->sum('cost') / max($records->sum('quantity_kg'), 1), 2) }} MXN</td>
                <td class="text-right"><strong>${{ number_format($records->sum('cost'), 2) }} MXN</strong></td>
            </tr>
            @empty
            <tr>
                <td colspan="5" class="text-center" style="padding: 20px; color: #6b7280;">No records available</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Confidential Document - Boviflow Systems
    </div>
</body>

</html>
