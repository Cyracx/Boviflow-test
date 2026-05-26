


export const formatters = {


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



    weight: (
        value: number | string | null | undefined,
        decimals = 1,
    ): string => {
        return formatters.format(value, decimals) + ' kg';
    },



    currency: (
        value: number | string | null | undefined,
        decimals = 2,
        symbol = '$',
    ): string => {
        return symbol + formatters.format(value, decimals);
    },



    feedQuantity: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return formatters.format(value, decimals) + ' kg';
    },



    dailyGain: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return formatters.format(value, decimals) + ' kg/día';
    },



    days: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' días';
    },



    percentage: (
        value: number | string | null | undefined,
        decimals = 0,
    ): string => {
        return formatters.format(value, decimals) + '%';
    },



    costPerKg: (
        value: number | string | null | undefined,
        decimals = 2,
    ): string => {
        return '$' + formatters.format(value, decimals) + '/kg';
    },



    score: (
        value: number | string | null | undefined,
        decimals = 0,
        outOfHundred = false,
    ): string => {
        const suffix = outOfHundred ? '/100' : 'pts';
        return formatters.format(value, decimals) + ' ' + suffix;
    },



    animalCount: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' animales';
    },



    capacity: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' espacios';
    },



    timeInPen: (value: number | string | null | undefined): string => {
        return formatters.format(value, 0) + ' días';
    },



    age: (value: string | null | undefined): string => {
        return value || 'N/A';
    },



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



    useFormatters: () => formatters,
};



export const NumberFormatterPlugin = {
    install: (app: any) => {
        app.config.globalProperties.$format = formatters;
    },
};



export const useNumberFormatter = () => {
    return formatters;
};

export default formatters;
