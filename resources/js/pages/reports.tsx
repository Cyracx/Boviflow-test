import { Head } from '@inertiajs/react';
import { FileText, Download } from 'lucide-react';
import React, { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

export default function Reports() {
    const { t } = useTranslation();
    const { addToast } = useToast();
    const [loading, setLoading] = useState<string | null>(null);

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
    ];

    const handleDownload = async (reportId: string, href: string, filename: string) => {
        setLoading(reportId);
        try {
            const response = await fetch(href);
            const contentType = response.headers.get('content-type');
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Server error:', response.status, errorText);
                throw new Error(`Server error ${response.status}: ${errorText.substring(0, 200)}`);
            }
            
            if (!contentType || !contentType.includes('application/pdf')) {
                console.error('Unexpected content type:', contentType);
                const text = await response.text();
                console.error('Response content:', text.substring(0, 500));
                throw new Error('Invalid response: expected PDF but got ' + contentType);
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
        } catch (error) {
            console.error('Download error:', error);
            addToast({
                message: 'Failed to download report: ' + (error instanceof Error ? error.message : 'Unknown error'),
                type: 'error',
            });
        } finally {
            setLoading(null);
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('nav.reports'), href: '/reports' }]}>
            <Head title={t('reports.title')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">{t('reports.title')}</h1>
                    <p className="text-muted-foreground mt-2">{t('reports.description')}</p>
                </div>

                {/* Reports Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {reports.map((report) => {
                        const Icon = report.icon;
                        return (
                            <button
                                key={report.id}
                                onClick={() => handleDownload(report.id, report.href, report.filename)}
                                disabled={loading !== null}
                                className="block p-6 rounded-lg border border-border bg-card hover:bg-muted/50 transition-colors text-left disabled:opacity-50"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <Icon className="w-8 h-8 text-primary" />
                                    <Download className={`w-5 h-5 text-muted-foreground ${loading === report.id ? 'animate-bounce' : ''}`} />
                                </div>
                                <h2 className="text-lg font-semibold text-foreground mb-2">{report.title}</h2>
                                <p className="text-sm text-muted-foreground">{report.description}</p>
                                {loading === report.id && <p className="text-xs text-primary mt-3">{t('reports.downloading')}</p>}
                            </button>
                        );
                    })}
                </div>
            </div>
        </AppLayout>
    );
}
