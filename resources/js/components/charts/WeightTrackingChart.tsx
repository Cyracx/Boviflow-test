import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
import { formatWeight } from '@/utils/format-number';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';

interface WeightData {
    ear_number: string;
    current_weight: number;
    current_weight_date: string;
    days_since_weigh: number | null;
    daily_weight_gain: number;
    estimated_monthly_gain: number;
    birth_date: string;
    age_days: number | null;
}

interface WeightTrackingChartProps {
    preloadedData?: WeightData[];
}

export default function WeightTrackingChart({
    preloadedData,
}: WeightTrackingChartProps) {
    const { t } = useTranslation();
    const { colors } = useTheme();
    const [loading, setLoading] = useState(!preloadedData);
    const [error, setError] = useState<string | null>(null);
    const [data, setData] = useState<WeightData[]>([]);
    const [sortBy, setSortBy] = useState<'weight' | 'gain' | 'recent'>(
        'recent',
    );
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;

    const fetchWeightData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await fetch('/api/analytics/weight-growth', {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                    'Content-Type': 'application/json',
                },
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const result = await response.json();
            setData(Array.isArray(result) ? result : []);
        } catch (error) {
            console.error('Error fetching weight data:', error);
            setError(error instanceof Error ? error.message : 'Unknown error');
        } finally {
            setLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (
            preloadedData &&
            Array.isArray(preloadedData) &&
            preloadedData.length > 0
        ) {
            setData(preloadedData);
            setLoading(false);
            setCurrentPage(1);
        } else if (!preloadedData) {
            void fetchWeightData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [preloadedData]);

    const sortedData = React.useMemo(() => {
        const sorted = [...data];
        switch (sortBy) {
            case 'weight':
                return sorted.sort(
                    (a, b) => b.current_weight - a.current_weight,
                );
            case 'gain':
                return sorted.sort(
                    (a, b) => b.daily_weight_gain - a.daily_weight_gain,
                );
            case 'recent':
            default:
                return sorted.sort(
                    (a, b) =>
                        (a.days_since_weigh ?? 999) -
                        (b.days_since_weigh ?? 999),
                );
        }
    }, [data, sortBy]);

    const paginatedData = React.useMemo(() => {
        const startIdx = (currentPage - 1) * itemsPerPage;
        return sortedData.slice(startIdx, startIdx + itemsPerPage);
    }, [sortedData, currentPage]);

    const totalPages = Math.ceil(sortedData.length / itemsPerPage);

    const stats = React.useMemo(() => {
        if (data.length === 0) return null;
        const avgWeight =
            data.reduce((sum, item) => sum + item.current_weight, 0) /
            data.length;
        const avgGain =
            data.reduce((sum, item) => sum + item.daily_weight_gain, 0) /
            data.length;
        const maxGain = Math.max(...data.map((d) => d.daily_weight_gain));
        const minGain = Math.min(...data.map((d) => d.daily_weight_gain));

        return { avgWeight, avgGain, maxGain, minGain };
    }, [data]);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center text-muted-foreground">
                {t('common.loading')}
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex h-64 items-center justify-center text-red-500">
                {t('common.error')}: {error}
            </div>
        );
    }

    if (data.length === 0) {
        return (
            <div className="flex h-64 items-center justify-center text-muted-foreground">
                {t('common.no_data')}
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Controles */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setSortBy('recent')}
                    className="rounded px-2 py-1 text-xs transition-colors sm:px-3 sm:text-sm"
                    style={{
                        backgroundColor:
                            sortBy === 'recent' ? '#2962FF' : colors.background,
                        color: sortBy === 'recent' ? '#fff' : colors.text,
                        border: `1px solid ${colors.gridLines}`,
                    }}
                >
                    Reciente
                </button>
                <button
                    onClick={() => setSortBy('weight')}
                    className="rounded px-2 py-1 text-xs transition-colors sm:px-3 sm:text-sm"
                    style={{
                        backgroundColor:
                            sortBy === 'weight' ? '#2962FF' : colors.background,
                        color: sortBy === 'weight' ? '#fff' : colors.text,
                        border: `1px solid ${colors.gridLines}`,
                    }}
                >
                    Peso
                </button>
                <button
                    onClick={() => setSortBy('gain')}
                    className="rounded px-2 py-1 text-xs transition-colors sm:px-3 sm:text-sm"
                    style={{
                        backgroundColor:
                            sortBy === 'gain' ? '#2962FF' : colors.background,
                        color: sortBy === 'gain' ? '#fff' : colors.text,
                        border: `1px solid ${colors.gridLines}`,
                    }}
                >
                    Ganancia
                </button>
            </div>

            {/* Estadísticas - Responsivas */}
            {stats && (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3 md:gap-4">
                    <div
                        className="rounded-lg p-2 sm:p-3"
                        style={{ backgroundColor: colors.background }}
                    >
                        <p
                            className="truncate text-xs"
                            style={{ color: colors.legend }}
                        >
                            Promedio
                        </p>
                        <p
                            className="mt-1 text-base font-bold whitespace-nowrap sm:text-lg"
                            style={{ color: colors.text }}
                        >
                            {formatWeight(stats.avgWeight)}
                        </p>
                    </div>
                    <div
                        className="rounded-lg p-2 sm:p-3"
                        style={{ backgroundColor: colors.background }}
                    >
                        <p
                            className="truncate text-xs"
                            style={{ color: colors.legend }}
                        >
                            Ganancia
                        </p>
                        <p
                            className="mt-1 flex items-center gap-1 text-sm font-bold whitespace-nowrap sm:text-base"
                            style={{
                                color:
                                    stats.avgGain > 0 ? '#16a34a' : '#dc2626',
                            }}
                        >
                            {stats.avgGain > 0 ? (
                                <TrendingUp className="h-3 w-3" />
                            ) : (
                                <TrendingDown className="h-3 w-3" />
                            )}
                            <span>
                                {formatWeight(Math.abs(stats.avgGain))}/d
                            </span>
                        </p>
                    </div>
                    <div
                        className="rounded-lg p-2 sm:p-3"
                        style={{ backgroundColor: colors.background }}
                    >
                        <p
                            className="truncate text-xs"
                            style={{ color: colors.legend }}
                        >
                            Máximo
                        </p>
                        <p
                            className="mt-1 text-base font-bold whitespace-nowrap sm:text-lg"
                            style={{ color: '#16a34a' }}
                        >
                            +{formatWeight(stats.maxGain)}
                        </p>
                    </div>
                    <div
                        className="rounded-lg p-2 sm:p-3"
                        style={{ backgroundColor: colors.background }}
                    >
                        <p
                            className="truncate text-xs"
                            style={{ color: colors.legend }}
                        >
                            Mínimo
                        </p>
                        <p
                            className="mt-1 text-base font-bold whitespace-nowrap sm:text-lg"
                            style={{ color: '#dc2626' }}
                        >
                            {stats.minGain > 0 ? '+' : ''}
                            {formatWeight(stats.minGain)}
                        </p>
                    </div>
                </div>
            )}

            {/* Tabla de datos con paginación */}
            <div className="space-y-4">
                {/* Indicador de datos */}
                <div
                    className="flex items-center justify-between text-xs sm:text-sm"
                    style={{ color: colors.legend }}
                >
                    <span>
                        Mostrando {(currentPage - 1) * itemsPerPage + 1} -{' '}
                        {Math.min(
                            currentPage * itemsPerPage,
                            sortedData.length,
                        )}{' '}
                        de {sortedData.length} animales
                    </span>
                </div>

                {/* Tabla responsiva */}
                <div
                    className="overflow-x-auto rounded-lg border"
                    style={{ borderColor: colors.gridLines }}
                >
                    <table className="w-full text-xs sm:text-sm">
                        <thead>
                            <tr style={{ backgroundColor: colors.background }}>
                                <th
                                    className="px-2 py-2 text-left font-semibold sm:px-4 sm:py-3"
                                    style={{ color: colors.text }}
                                >
                                    Animal
                                </th>
                                <th
                                    className="px-2 py-2 text-left font-semibold sm:px-4 sm:py-3"
                                    style={{ color: colors.text }}
                                >
                                    Peso
                                </th>
                                <th
                                    className="hidden px-2 py-2 text-left font-semibold md:table-cell md:px-4 md:py-3"
                                    style={{ color: colors.text }}
                                >
                                    Ganancia
                                </th>
                                <th
                                    className="hidden px-2 py-2 text-left font-semibold lg:table-cell lg:px-4 lg:py-3"
                                    style={{ color: colors.text }}
                                >
                                    Mensual
                                </th>
                                <th
                                    className="px-2 py-2 text-left font-semibold sm:px-4 sm:py-3"
                                    style={{ color: colors.text }}
                                >
                                    Medición
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {paginatedData.map((item, idx) => (
                                <tr
                                    key={idx}
                                    style={{
                                        borderBottomColor: colors.gridLines,
                                        borderBottomWidth: '1px',
                                    }}
                                >
                                    <td
                                        className="px-2 py-2 font-mono font-semibold sm:px-4 sm:py-3"
                                        style={{ color: colors.text }}
                                    >
                                        {item.ear_number}
                                    </td>
                                    <td
                                        className="px-2 py-2 sm:px-4 sm:py-3"
                                        style={{ color: colors.text }}
                                    >
                                        <span className="font-semibold">
                                            {formatWeight(item.current_weight)}
                                        </span>
                                    </td>
                                    <td className="hidden px-2 py-2 md:table-cell md:px-4 md:py-3">
                                        <div className="flex items-center gap-1">
                                            {item.daily_weight_gain > 0 ? (
                                                <TrendingUp
                                                    className="h-3 w-3"
                                                    style={{ color: '#16a34a' }}
                                                />
                                            ) : (
                                                <TrendingDown
                                                    className="h-3 w-3"
                                                    style={{ color: '#dc2626' }}
                                                />
                                            )}
                                            <span
                                                style={{
                                                    color:
                                                        item.daily_weight_gain >
                                                        0
                                                            ? '#16a34a'
                                                            : '#dc2626',
                                                }}
                                                className="text-xs md:text-sm"
                                            >
                                                {item.daily_weight_gain > 0
                                                    ? '+'
                                                    : ''}
                                                {formatWeight(
                                                    item.daily_weight_gain,
                                                )}
                                            </span>
                                        </div>
                                    </td>
                                    <td
                                        className="hidden px-2 py-2 lg:table-cell lg:px-4 lg:py-3"
                                        style={{
                                            color:
                                                item.estimated_monthly_gain > 0
                                                    ? '#16a34a'
                                                    : '#dc2626',
                                        }}
                                    >
                                        <span className="text-xs lg:text-sm">
                                            {item.estimated_monthly_gain > 0
                                                ? '+'
                                                : ''}
                                            {formatWeight(
                                                item.estimated_monthly_gain,
                                            )}
                                        </span>
                                    </td>
                                    <td
                                        className="px-2 py-2 sm:px-4 sm:py-3"
                                        style={{ color: colors.legend }}
                                    >
                                        <div className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            <span className="text-xs sm:text-sm">
                                                {item.current_weight_date
                                                    ? (() => {
                                                          const date = new Date(
                                                              item.current_weight_date,
                                                          );
                                                          // Validar que la fecha sea válida
                                                          if (
                                                              isNaN(
                                                                  date.getTime(),
                                                              )
                                                          ) {
                                                              return 'Inválida';
                                                          }
                                                          return date.toLocaleDateString(
                                                              'es-ES',
                                                              {
                                                                  month: 'short',
                                                                  day: 'numeric',
                                                              },
                                                          );
                                                      })()
                                                    : 'N/A'}
                                                {item.days_since_weigh !==
                                                    null && (
                                                    <span className="ml-1 hidden sm:inline">
                                                        (
                                                        {Math.abs(
                                                            Math.floor(
                                                                item.days_since_weigh,
                                                            ),
                                                        )}
                                                        d)
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Controles de paginación */}
                {totalPages > 1 && (
                    <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-between">
                        <div
                            className="text-xs sm:text-sm"
                            style={{ color: colors.legend }}
                        >
                            Página {currentPage} de {totalPages}
                        </div>
                        <div className="flex gap-2">
                            <button
                                onClick={() =>
                                    setCurrentPage(Math.max(1, currentPage - 1))
                                }
                                disabled={currentPage === 1}
                                className="rounded px-2 py-1 text-xs transition-colors disabled:opacity-50 sm:px-3 sm:py-2"
                                style={{
                                    backgroundColor:
                                        currentPage === 1
                                            ? colors.background
                                            : '#2962FF',
                                    color:
                                        currentPage === 1
                                            ? colors.legend
                                            : '#fff',
                                    border: `1px solid ${colors.gridLines}`,
                                }}
                            >
                                ← Anterior
                            </button>
                            <button
                                onClick={() =>
                                    setCurrentPage(
                                        Math.min(totalPages, currentPage + 1),
                                    )
                                }
                                disabled={currentPage === totalPages}
                                className="rounded px-2 py-1 text-xs transition-colors disabled:opacity-50 sm:px-3 sm:py-2"
                                style={{
                                    backgroundColor:
                                        currentPage === totalPages
                                            ? colors.background
                                            : '#2962FF',
                                    color:
                                        currentPage === totalPages
                                            ? colors.legend
                                            : '#fff',
                                    border: `1px solid ${colors.gridLines}`,
                                }}
                            >
                                Siguiente →
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
