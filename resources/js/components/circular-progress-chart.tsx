interface CircularProgressChartProps {
    percentage: number;
    label: string;
    count: number;
    strokeColor: string;
}

export default function CircularProgressChart({
    percentage,
    label,
    count,
    strokeColor,
}: CircularProgressChartProps) {
    const validPercentage = isNaN(percentage)
        ? 0
        : Math.min(Math.max(percentage, 0), 100);
    const circumference = 2 * Math.PI * 15.9155;
    const strokeDashoffset =
        circumference - (validPercentage / 100) * circumference;

    return (
        <div className="flex flex-col items-center justify-center rounded-xl border-2 border-border p-6">
            <svg
                className="mb-4 h-24 w-24 -rotate-90 transform md:h-28 md:w-28"
                viewBox="0 0 36 36"
            >
                {/* Background circle */}
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.2"
                    className="text-muted-foreground"
                />
                {/* Progress circle with animation */}
                <circle
                    cx="18"
                    cy="18"
                    r="15.9155"
                    fill="none"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                        transition: 'stroke-dashoffset 1s ease-out',
                    }}
                />
                {/* Center text */}
                <text
                    x="18"
                    y="18"
                    dy="0.35em"
                    textAnchor="middle"
                    transform="rotate(90 18 18)"
                    className="fill-foreground text-[11px] font-bold"
                >
                    {validPercentage.toFixed(0)}%
                </text>
            </svg>

            <p className="mb-1 text-2xl font-bold text-foreground md:text-3xl">
                {count}
            </p>
            <p className="text-center text-sm text-muted-foreground">{label}</p>
        </div>
    );
}
