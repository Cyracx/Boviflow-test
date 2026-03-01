import { Head, Link } from '@inertiajs/react';
import { Syringe, Bug, Pill, Heart, Plus } from 'lucide-react';
import React, { useState } from 'react';
import AddHealthRecordModal from '@/components/add-health-record-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface HealthRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        ear_number: string;
        sex: 'M' | 'F';
    };
    record_date: string;
    type: 'vaccine' | 'dewormer' | 'vitamin' | 'treatment';
    medication_name: string;
    next_dose_date: string | null;
    cost: number;
    notes: string | null;
}

interface Animal {
    id: number;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    healthRecords: {
        data: HealthRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

const getTypeLabels = (t: (key: string) => string): Record<string, { label: string; icon: React.ReactNode }> => ({
    vaccine: { label: t('health.vaccine'), icon: <Syringe className="w-4 h-4" /> },
    dewormer: { label: t('health.dewormer'), icon: <Bug className="w-4 h-4" /> },
    vitamin: { label: t('health.vitamin'), icon: <Pill className="w-4 h-4" /> },
    treatment: { label: t('health.treatment'), icon: <Heart className="w-4 h-4" /> },
});

const getBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    switch (type) {
        case 'vaccine':
            return 'default';
        case 'treatment':
            return 'destructive';
        default:
            return 'secondary';
    }
};

export default function HealthRecordsIndex({ healthRecords, animals }: Props) {
    const { t } = useTranslation();
    const typeLabels = getTypeLabels(t);
    const [openModal, setOpenModal] = useState(false);

    return (
        <AppLayout breadcrumbs={[{ title: t('nav.health_records'), href: '/health-records' }]}>
            <Head title={t('nav.health_records')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                        <Heart className="w-8 h-8" />
                        {t('nav.health_records')}
                    </h1>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            {t('health.add_health_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">← {t('health.back_to_animals')}</Button>
                        </Link>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-lg border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full divide-y divide-border">
                            <thead className="bg-muted">
                                <tr className="text-left text-sm font-semibold text-foreground">
                                    <th className="px-6 py-3">{t('health.animal_id')}</th>
                                    <th className="px-6 py-3">{t('health.animal_sex')}</th>
                                    <th className="px-6 py-3">{t('health.record_date')}</th>
                                    <th className="px-6 py-3">{t('health.type')}</th>
                                    <th className="px-6 py-3">{t('health.medication')}</th>
                                    <th className="px-6 py-3">{t('health.next_dose')}</th>
                                    <th className="px-6 py-3">{t('health.cost')}</th>
                                    <th className="px-6 py-3">{t('health.notes')}</th>
                                    <th className="px-6 py-3">{t('animals.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {healthRecords.data && healthRecords.data.length > 0 ? (
                                    healthRecords.data.map((record) => (
                                        <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">
                                                {record.animal.ear_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {record.animal.sex === 'M' ? `♂ ${t('health.male')}` : `♀ ${t('health.female')}`}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {new Date(record.record_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <Badge variant={getBadgeVariant(record.type)}>
                                                    {typeLabels[record.type].label}
                                                </Badge>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {record.medication_name}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {record.next_dose_date
                                                    ? new Date(record.next_dose_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                          year: 'numeric',
                                                          month: 'short',
                                                          day: 'numeric',
                                                      })
                                                    : '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-muted-foreground">
                                                ${Number(record.cost).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
                                                {record.notes || '—'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Link href={`/animals/${record.animal_id}`}>
                                                    <Button variant="secondary" size="sm">
                                                        {t('health.view_animal')}
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            {t('health.no_records')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Info */}
                <div className="text-sm text-muted-foreground">
                    {t('health.showing', { showing: healthRecords.data.length, total: healthRecords.total })}
                </div>

                {/* Add Health Record Modal */}
                <AddHealthRecordModal 
                    open={openModal} 
                    onOpenChange={setOpenModal}
                    animals={animals}
                />
            </div>
        </AppLayout>
    );
}
