<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>Feed Costs Report</title>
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
        .period-info {
            background: #f5f5f5;
            padding: 10px;
            margin-bottom: 20px;
            border-left: 4px solid #2d5016;
        }
        .period-info p {
            margin: 3px 0;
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
        .text-right {
            text-align: right;
        }
        .text-center {
            text-align: center;
        }
        .total-row {
            background: #e8f0df !important;
            font-weight: bold;
        }
        .highlight {
            color: #2d5016;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: 1fr 1fr 1fr;
            gap: 20px;
            margin: 20px 0;
        }
        .summary-box {
            background: #e8f0df;
            padding: 15px;
            border-radius: 4px;
            border-left: 4px solid #2d5016;
            text-align: center;
        }
        .summary-label {
            font-size: 12px;
            color: #666;
            text-transform: uppercase;
        }
        .summary-value {
            font-size: 22px;
            font-weight: bold;
            color: #2d5016;
            margin-top: 8px;
        }
        .footer {
            margin-top: 30px;
            padding-top: 15px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 11px;
            color: #999;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>SUPPLY COSTS REPORT</h1>
        <p>Feed Spending Analysis</p>
    </div>

    <div class="period-info">
        <p><strong>Period:</strong> {{ $startDate->format('d/m/Y') }} - {{ $endDate->format('d/m/Y') }}</p>
        <p><strong>Duration:</strong> {{ $period === 'week' ? '1 Week' : ($period === 'month' ? '1 Month' : ($period === 'quarter' ? '1 Quarter' : '1 Year')) }}</p>
        <p><strong>Generation Date:</strong> {{ now()->format('d/m/Y H:i') }}</p>
    </div>

    <div class="summary-grid">
        <div class="summary-box">
            <div class="summary-label">Total Cost</div>
            <div class="summary-value">${{ number_format($totalCost, 2) }}</div>
        </div>
        <div class="summary-box">
            <div class="summary-label">Total Quantity (kg)</div>
            <div class="summary-value">{{ number_format($totalQuantity, 2) }}</div>
        </div>
        <div class="summary-box">
            <div class="summary-label">Unit Cost</div>
            <div class="summary-value">${{ number_format($totalCost / max($totalQuantity, 1), 2) }}/kg</div>
        </div>
    </div>

    <div class="section-title">COSTS BY ANIMAL</div>
    <table>
        <thead>
            <tr>
                <th>Animal Ear Number</th>
                <th class="text-right">Records</th>
                <th class="text-right">Quantity (kg)</th>
                <th class="text-right">Total Cost</th>
                <th class="text-right">Cost/kg</th>
                <th class="text-right">% of Total</th>
            </tr>
        </thead>
        <tbody>
            @forelse($costsByAnimal as $item)
            <tr>
                <td>
                    <strong>{{ $item['animal']->ear_number }}</strong>
                    <br>
                    <small style="color: #666;">{{ ucfirst($item['animal']->sex) }} - {{ $item['animal']->status }}</small>
                </td>
                <td style="text-align: right;">{{ $item['records_count'] }}</td>
                <td style="text-align: right;">{{ number_format($item['total_quantity'], 2) }}</td>
                <td style="text-align: right;"><span class="highlight">${{ number_format($item['total_cost'], 2) }}</span></td>
                <td style="text-align: right;">${{ number_format($item['average_cost_per_kg'], 2) }}</td>
                <td style="text-align: right;">{{ number_format(($item['total_cost'] / $totalCost) * 100, 1) }}%</td>
            </tr>
            @empty
            <tr>
                <td colspan="6" style="text-align: center;">No feeding records for the selected period</td>
            </tr>
            @endforelse
            @if($costsByAnimal->count() > 0)
            <tr class="total-row">
                <td><strong>TOTAL</strong></td>
                <td style="text-align: right;">{{ $costsByAnimal->sum('records_count') }}</td>
                <td style="text-align: right;"><strong>{{ number_format($totalQuantity, 2) }}</strong></td>
                <td style="text-align: right;"><strong>${{ number_format($totalCost, 2) }}</strong></td>
                <td style="text-align: right;"><strong>${{ number_format($totalCost / max($totalQuantity, 1), 2) }}</strong></td>
                <td style="text-align: right;"><strong>100%</strong></td>
            </tr>
            @endif
        </tbody>
    </table>

    <div class="section-title">ANALYSIS BY FEED TYPE</div>
    <table>
        <thead>
            <tr>
                <th>Feed Type</th>
                <th class="text-right">Records</th>
                <th class="text-right">Total Quantity (kg)</th>
                <th class="text-right">Total Cost</th>
                <th class="text-right">Average Cost/kg</th>
            </tr>
        </thead>
        <tbody>
            @php
                $feedTypes = \App\Models\FeedRecord::with('animal')
                    ->where('record_date', '>=', $startDate)
                    ->get()
                    ->groupBy('feed_type');
            @endphp
            @forelse($feedTypes as $feedType => $records)
            <tr>
                <td><strong>{{ $feedType }}</strong></td>
                <td style="text-align: right;">{{ $records->count() }}</td>
                <td style="text-align: right;">{{ number_format($records->sum('quantity_kg'), 2) }}</td>
                <td style="text-align: right;"><span class="highlight">${{ number_format($records->sum('cost'), 2) }}</span></td>
                <td style="text-align: right;">${{ number_format($records->sum('cost') / $records->sum('quantity_kg'), 2) }}</td>
            </tr>
            @empty
            <tr>
                <td colspan="5" class="text-center">No records</td>
            </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        <p>Document automatically generated by Livestock Control System</p>
        <p>This report contains sensitive operational cost information</p>
    </div>
</body>
</html>
