/**
 * Formateadores de números para Vue/TypeScript
 * Usa comas como separador de miles (estándar español)
 */

export const formatters = {
    /**
     * Formatea un número con comas como separador de miles
     * @example format(1500.50, 2) → "1.500,50"
     */
    format: (
        value: number | string | null | undefined,
        decimals = 0,
    ): string => {
        if (value === null || value === undefined || value === '') {
            return '0';
        }

        const number = typeof value === 'string' ? parseFloat(value) : value;
        if (isNaN(number)) return '0';

        return new Intl.NumberFormat('es-ES', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals,
        }).format(number);
    },

    /**
     * Formatea peso en kilogramos
     * @example weight(150.5) → "150,5 kg"
     */
    weight: (
        value: number | string | null | undefined,
        decimals = 1,
    ): string => {
        return formatters.format(value, decimals) + ' kg';
    },

    /**
     * Formatea costo/precio
     * @example currency(1500, 2) → "$1.500,00"
     */
    currency: (
        value: number | string | null | undefined,
        decimals = 2,
        symbol = '$',
    ): string => {
        return symbol + formatters.format(value, decimals);
    },

    /**
     * Formatea cantidad de alimento
     * @example feedQuantity(50.25) → "50,25 kg"
     */
    feedQuantity: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return formatters.format(value, decimals) + ' kg';
    },

    /**
     * Formatea ganancia de peso diaria
     * @example dailyGain(0.5) → "0,5 kg/día"
     */
    dailyGain: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return formatters.format(value, decimals) + ' kg/día';
    },

    /**
     * Formatea días
     * @example days(150) → "150 días"
     */
    days: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' días';
    },

    /**
     * Formatea porcentaje
     * @example percentage(75.5) → "75,5%"
     */
    percentage: (
        value: number | string | null | undefined,
        decimals = 0,
    ): string => {
        return formatters.format(value, decimals) + '%';
    },

    /**
     * Formatea costo por kilogramo
     * @example costPerKg(25.5) → "$25,50/kg"
     */
    costPerKg: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return '$' + formatters.format(value, decimals) + '/kg';
    },

    /**
     * Formatea score (0-100)
     * @example score(85) → "85 pts"
     */
    score: (
        value: number | string | null | undefined,
        decimals = 0,
        outOfHundred = false,
    ): string => {
        const suffix = outOfHundred ? '/100' : 'pts';
        return formatters.format(value, decimals) + ' ' + suffix;
    },

    /**
     * Formatea cantidad de animales
     * @example animalCount(50) → "50 animales"
     */
    animalCount: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' animales';
    },

    /**
     * Formatea capacidad de corral
     * @example capacity(80) → "80 espacios"
     */
    capacity: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' espacios';
    },

    /**
     * Formatea tiempo en corral
     * @example timeInPen(30) → "30 días"
     */
    timeInPen: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' días';
    },

    /**
     * Formatea edad (ya viene formateada del backend)
     * @example age("2 años 4 meses") → "2 años 4 meses"
     */
    age: (value: string | null | undefined): string => {
        return value || 'N/A';
    },

    /**
     * Formatea valor general con tipo
     * @example tableValue(150.5, 'weight') → "150,5 kg"
     */
    tableValue: (
        value: number | string | null | undefined,
        type:
            | 'weight'
            | 'currency'
            | 'percentage'
            | 'days'
            | 'kg_per_day'
            | 'cost_per_kg'
            | 'animals'
            | 'capacity'
            | 'score'
            | 'number' = 'number',
        decimals = 0,
    ): string => {
        switch (type) {
            case 'weight':
                return formatters.weight(value, decimals);
            case 'currency':
                return formatters.currency(value, decimals);
            case 'percentage':
                return formatters.percentage(value, decimals);
            case 'days':
                return formatters.days(value);
            case 'kg_per_day':
                return formatters.dailyGain(value, decimals);
            case 'cost_per_kg':
                return formatters.costPerKg(value, decimals);
            case 'animals':
                return formatters.animalCount(value);
            case 'capacity':
                return formatters.capacity(value);
            case 'score':
                return formatters.score(value, decimals);
            default:
                return formatters.format(value, decimals);
        }
    },

    /**
     * Composable/Hook para usar en componentes Vue
     * Retorna objeto con todos los formateadores
     */
    useFormatters: () => formatters,
};

/**
 * Plugin Vue para usar globalmente
 * Uso: app.use(NumberFormatterPlugin)
 * En componentes: {{ $format.weight(150) }}
 */
export const NumberFormatterPlugin = {
    install: (app: any) => {
        app.config.globalProperties.$format = formatters;
    },
};

/**
 * Composable para usar en componentes Vue 3
 * Uso: const { format, weight, currency } = useNumberFormatter()
 */
export const useNumberFormatter = () => {
    return formatters;
};

export default formatters;
