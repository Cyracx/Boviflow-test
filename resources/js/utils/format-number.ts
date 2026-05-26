

export function formatNumber(
    value: number | string,
    decimals: number = 2,
): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(num)) return '0,00';

    return new Intl.NumberFormat('es-ES', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}



export function formatCurrency(
    value: number | string,
    decimals: number = 2,
): string {
    const num = typeof value === 'string' ? parseFloat(value) : value;

    if (isNaN(num)) return '$0,00';

    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN',
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(num);
}



export function formatWeight(
    value: number | string,
    unit: string = 'kg',
): string {
    const formatted = formatNumber(value, 2);
    return `${formatted} ${unit}`;
}



export function formatTooltipValue(
    value: any,
    type: 'currency' | 'number' | 'weight' = 'number',
): string {
    if (value === null || value === undefined) return '0,00';

    const num = typeof value === 'string' ? parseFloat(value) : value;

    switch (type) {
        case 'currency':
            return formatCurrency(num);
        case 'weight':
            return formatWeight(num);
        default:
            return formatNumber(num);
    }
}
