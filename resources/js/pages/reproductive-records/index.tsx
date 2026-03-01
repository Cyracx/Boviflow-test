import { Head, Link } from '@inertiajs/react';
import { Baby, Plus } from 'lucide-react';
import React, { useState } from 'react';
import AddReproductiveRecordModal from '@/components/add-reproductive-record-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface ReproductiveRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        ear_number: string;
        sex: 'M' | 'F';
    };
    mating_date: string | null;
    insemination_date: string | null;
    calving_date: string | null;
    notes: string | null;
}

interface Animal {
    id: number;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    reproductiveRecords: {
        data: ReproductiveRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

const getReproductiveStatus = (record: ReproductiveRecordsData): { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' } => {
    if (record.calving_date) {
        return { label: 'Calved', variant: 'secondary' };
    }
    if (record.insemination_date) {
        return { label: 'Inseminated', variant: 'secondary' };
    }
    if (record.mating_date) {
        return { label: 'Mated', variant: 'default' };
    }
    return { label: 'No Record', variant: 'outline' };
};

export default function ReproductiveRecordsIndex({ reproductiveRecords, animals }: Props) {
    const { t } = useTranslation();
    const [openModal, setOpenModal] = useState(false);

    return (
        <AppLayout breadcrumbs={[{ title: t('reproductive.title'), href: '/reproductive-records' }]}>
            <Head title={t('reproductive.title')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                        <Baby className="w-8 h-8" />
                        {t('reproductive.title')}
                    </h1>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            {t('reproductive.add_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">← {t('reproductive.back_to_animals')}</Button>
                        </Link>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-lg border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full divide-y divide-border">
                            <thead className="bg-muted">
                                <tr className="text-left text-sm font-semibold text-foreground">
                                    <th className="px-6 py-3">{t('reproductive.table_id')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_sex')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_mating_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_insemination_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_calving_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_status')}</th>
                                    <th className="px-6 py-3">{t('common.notes')}</th>
                                    <th className="px-6 py-3">{t('animals.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {reproductiveRecords.data && reproductiveRecords.data.length > 0 ? (
                                    reproductiveRecords.data.map((record) => {
                                        const status = getReproductiveStatus(record);
                                        return (
                                            <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">
                                                    {record.animal.ear_number}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                    {record.animal.sex === 'M' ? `♂ ${t('reproductive.male')}` : `♀ ${t('reproductive.female')}`}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                    {record.mating_date
                                                        ? new Date(record.mating_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                    {record.insemination_date
                                                        ? new Date(record.insemination_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                    {record.calving_date
                                                        ? new Date(record.calving_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <Badge variant={status.variant}>
                                                        {status.label}
                                                    </Badge>
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground max-w-xs truncate">
                                                    {record.notes || '—'}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <Link href={`/animals/${record.animal_id}`}>
                                                        <Button variant="secondary" size="sm">
                                                            {t('reproductive.view_details')}
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={8} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            {t('reproductive.no_records')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Info */}
                <div className="text-sm text-muted-foreground">
                    Mostrando {reproductiveRecords.data.length} de {reproductiveRecords.total} registros
                </div>

                {/* Add Reproductive Record Modal */}
                <AddReproductiveRecordModal 
                    open={openModal} 
                    onOpenChange={setOpenModal}
                    animals={animals}
                />
            </div>
        </AppLayout>
    );
}
