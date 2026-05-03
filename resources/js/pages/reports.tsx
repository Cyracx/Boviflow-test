import { Head } from '@inertiajs/react';
import { FileText, Download, X } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface Animal {
    id: number;
    uuid: string;
    ear_number: string;
    sex: string;
    status: string;
}

export default function Reports() {
    const { t } = useTranslation();
    const { addToast } = useToast();
    const [loading, setLoading] = useState<string | null>(null);
    const [showAnimalModal, setShowAnimalModal] = useState(false);
    const [selectedAnimal, setSelectedAnimal] = useState<string | null>(null);
    const [animals, setAnimals] = useState<Animal[]>([]);
    const [animalsLoading, setAnimalsLoading] = useState(false);

    useEffect(() => {
        const fetchAnimals = async () => {
            try {
                setAnimalsLoading(true);
                const response = await fetch('/api/animals/list');
                const data = await response.json();
                setAnimals(data);
            } catch (error) {
                console.error('Error loading animals:', error);
                addToast({
                    message: t('reports.animal_loaded_error'),
                    type: 'error',
                });
            } finally {
                setAnimalsLoading(false);
            }
        };
        fetchAnimals();
    }, [addToast, t]);

    const reports = [
        {
            id: 'feed-costs',
            title: t('reports.feed_costs'),
            description: t('reports.feed_costs_description'),
            icon: FileText,
            href: '/reports/feed-costs',
            filename: 'feed_costs_report.pdf',
        },
        {
            id: 'health-inventory',
            title: t('reports.health_inventory'),
            description: t('reports.health_inventory_description'),
            icon: FileText,
            href: '/reports/health-inventory',
            filename: 'health_inventory.pdf',
        },
        {
            id: 'animal-chart',
            title: t('reports.animal_report'),
            description: t('reports.animal_report_description'),
            icon: FileText,
            href: '/animals/{id}/pdf',
            filename: 'animal_{id}.pdf',
            requiresSelection: true,
        },
    ];

    const handleDownload = async (
        reportId: string,
        href: string,
        filename: string,
    ) => {
        setLoading(reportId);
        try {
            const response = await fetch(href);
            const contentType = response.headers.get('content-type');

            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server error:', response.status, errorText);
                throw new Error(
                    `Server error ${response.status}: ${errorText.substring(0, 200)}`,
                );
            }

            if (!contentType || !contentType.includes('application/pdf')) {
                console.error('Unexpected content type:', contentType);
                const text = await response.text();
                console.error('Response content:', text.substring(0, 500));
                throw new Error(
                    'Invalid response: expected PDF but got ' + contentType,
                );
            }

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

            addToast({
                message: `${filename} downloaded successfully`,
                type: 'success',
            });
        } catch (error) {
            console.error('Download error:', error);
            addToast({
                message:
                    'Failed to download report: ' +
                    (error instanceof Error ? error.message : 'Unknown error'),
                type: 'error',
            });
        } finally {
            setLoading(null);
        }
    };

    const handleAnimalChartDownload = () => {
        if (!selectedAnimal) {
            addToast({
                message: t('reports.select_animal_error'),
                type: 'error',
            });
            return;
        }

        // Asegurar que selectedAnimal es un UUID válido (contiene guiones)
        if (!selectedAnimal.includes('-')) {
            addToast({
                message: 'Por favor selecciona un animal válido',
                type: 'error',
            });
            return;
        }

        const animal = animals.find((a) => a.uuid === selectedAnimal);
        if (!animal) {
            addToast({
                message: 'No se encontró el animal seleccionado',
                type: 'error',
            });
            return;
        }

        const href = `/animals/${animal.uuid}/pdf`;
        const filename = `animal_${animal.ear_number}.pdf`;

        setShowAnimalModal(false);
        handleDownload('animal-chart', href, filename);
    };

    const formatAnimalId = (id: number) => {
        return String(id).padStart(3, '0');
    };

    return (
        <AppLayout
            breadcrumbs={[{ title: t('nav.reports'), href: '/reports' }]}
        >
            <Head title={t('reports.title')} />

            <div className="space-y-8 px-4 py-8 sm:px-6 lg:px-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('reports.title')}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        {t('reports.description')}
                    </p>
                </div>

                {/* Reports Grid */}
                <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                    {reports.map((report) => {
                        const Icon = report.icon;
                        const isAnimalChart = report.id === 'animal-chart';

                        return (
                            <button
                                key={report.id}
                                onClick={() =>
                                    isAnimalChart
                                        ? setShowAnimalModal(true)
                                        : handleDownload(
                                              report.id,
                                              report.href,
                                              report.filename,
                                          )
                                }
                                disabled={loading !== null}
                                className="block rounded-lg border border-border bg-card p-6 text-left transition-colors hover:bg-muted/50 disabled:opacity-50"
                            >
                                <div className="mb-4 flex items-start justify-between">
                                    <Icon className="h-8 w-8 text-primary" />
                                    <Download
                                        className={`h-5 w-5 text-muted-foreground ${loading === report.id ? 'animate-bounce' : ''}`}
                                    />
                                </div>
                                <h2 className="mb-2 text-lg font-semibold text-foreground">
                                    {report.title}
                                </h2>
                                <p className="text-sm text-muted-foreground">
                                    {report.description}
                                </p>
                                {loading === report.id && (
                                    <p className="mt-3 text-xs text-primary">
                                        {t('reports.downloading')}
                                    </p>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Animal Selection Modal */}
            {showAnimalModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-sm rounded-lg border border-border bg-card p-6 shadow-lg">
                        <div className="mb-6 flex items-center justify-between">
                            <h3 className="text-lg font-semibold text-foreground">
                                {t('reports.select_animal')}
                            </h3>
                            <button
                                onClick={() => {
                                    setShowAnimalModal(false);
                                    setSelectedAnimal(null);
                                }}
                                className="text-muted-foreground transition-colors hover:text-foreground"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label
                                    htmlFor="animal-select"
                                    className="mb-2 block text-sm font-medium text-foreground"
                                >
                                    Animal
                                </label>
                                <select
                                    id="animal-select"
                                    value={selectedAnimal || ''}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setSelectedAnimal(val ? val : null);
                                    }}
                                    disabled={animalsLoading}
                                    className="w-full rounded-lg border border-input bg-background px-3 py-2 text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    <option value="">
                                        {t('reports.select_animal_placeholder')}
                                    </option>
                                    {animals &&
                                        animals.map((animal) => (
                                            <option
                                                key={animal.id}
                                                value={animal.uuid}
                                            >
                                                {formatAnimalId(animal.id)} -{' '}
                                                {animal.ear_number} (
                                                {animal.sex} - {animal.status})
                                            </option>
                                        ))}
                                </select>
                            </div>

                            {animalsLoading && (
                                <p className="text-xs text-muted-foreground">
                                    Cargando animales...
                                </p>
                            )}

                            <div className="flex justify-end gap-2 pt-4">
                                <button
                                    onClick={() => {
                                        setShowAnimalModal(false);
                                        setSelectedAnimal(null);
                                    }}
                                    className="rounded-lg border border-input bg-background px-4 py-2 text-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                                >
                                    {t('reports.cancel')}
                                </button>
                                <button
                                    onClick={handleAnimalChartDownload}
                                    disabled={
                                        !selectedAnimal ||
                                        loading === 'animal-chart'
                                    }
                                    className="rounded-lg bg-primary px-4 py-2 text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {loading === 'animal-chart'
                                        ? t('reports.downloading')
                                        : t('reports.download')}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </AppLayout>
    );
}
