import React, { useEffect, useState } from 'react';

interface HealthAlert {
    id: number;
    ear_number: string;
    sex: string;
    status: string;
}

interface UpcomingBirth {
    id: number;
    ear_number: string;
    sex: string;
    calving_date: string;
}

interface HealthAlertsData {
    animals_without_checkup: HealthAlert[];
    upcoming_births: UpcomingBirth[];
}

export default function HealthAlertsWidget() {
    const [alerts, setAlerts] = useState<HealthAlertsData | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchAlerts = async () => {
        try {
            const response = await fetch('/api/analytics/health-alerts');
            const result = await response.json();
            setAlerts(result);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching health alerts:', error);
            setLoading(false);
        }
    };
    useEffect(() => {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        fetchAlerts();
    }, []);
    if (loading || !alerts) {
        return <div className="flex items-center justify-center h-32">Loading...</div>;
    }

    const hasAlerts = alerts.animals_without_checkup.length > 0 || alerts.upcoming_births.length > 0;

    return (
        <div className="space-y-4">
            {/* Alertas de chequeos pendientes */}
            {alerts.animals_without_checkup.length > 0 && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                    <h3 className="text-lg font-semibold text-yellow-800 mb-3">
                        ⚠️ Animales Sin Chequeo (últimos 3 meses)
                    </h3>
                    <div className="space-y-2">
                        {alerts.animals_without_checkup.map((animal) => (
                            <div
                                key={animal.id}
                                className="flex justify-between items-center bg-white p-3 rounded border border-yellow-200"
                            >
                                <div>
                                    <p className="font-semibold text-gray-800">{animal.ear_number}</p>
                                    <p className="text-sm text-gray-600">
                                        {animal.sex === 'male' ? 'Macho' : 'Hembra'} - {animal.status}
                                    </p>
                                </div>
                                <span className="px-3 py-1 bg-yellow-200 text-yellow-800 rounded-full text-sm font-medium">
                                    Pendiente
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Alertas de partos próximos */}
            {alerts.upcoming_births.length > 0 && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                    <h3 className="text-lg font-semibold text-blue-800 mb-3">
                        🐄 Partos Próximos (próximos 30 días)
                    </h3>
                    <div className="space-y-2">
                        {alerts.upcoming_births.map((birth) => (
                            <div
                                key={birth.id}
                                className="flex justify-between items-center bg-white p-3 rounded border border-blue-200"
                            >
                                <div>
                                    <p className="font-semibold text-gray-800">{birth.ear_number}</p>
                                    <p className="text-sm text-gray-600">
                                        {birth.sex === 'male' ? 'Macho' : 'Hembra'}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-semibold text-blue-800">
                                        {new Date(birth.calving_date).toLocaleDateString('es-ES')}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {Math.ceil(
                                            (new Date(birth.calving_date).getTime() - new Date().getTime()) /
                                                (1000 * 60 * 60 * 24)
                                        )}{' '}
                                        días
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {!hasAlerts && (
                <div className="bg-green-50 border-l-4 border-green-400 p-4 rounded">
                    <p className="text-green-800 font-semibold">✓ Excelente estado de alertas</p>
                    <p className="text-green-700 text-sm mt-1">No hay alertas pendientes de salud.</p>
                </div>
            )}
        </div>
    );
}
