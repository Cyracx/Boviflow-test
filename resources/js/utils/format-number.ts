/**
 * Formatea números usando punto como separador de miles y coma como separador decimal
 * Ejemplo: 1234567.89 → "1.234.567,89"
 */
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

/**
 * Formatea moneda con símbolo ($)
 * Ejemplo: 1234.56 → "$1.234,56"
 */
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

/**
 * Formatea peso/kg con unidad
 * Ejemplo: 250.5 → "250,50 kg"
 */
export function formatWeight(
    value: number | string,
    unit: string = 'kg',
): string {
    const formatted = formatNumber(value, 2);
    return `${formatted} ${unit}`;
}

/**
 * Formatea para tooltip de gráficos
 */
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
