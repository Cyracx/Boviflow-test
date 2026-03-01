import { Head, Link } from '@inertiajs/react';
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import { useTranslation } from '@/hooks/use-translation';
import AddFeedRecordModal from '@/components/add-feed-record-modal';

interface FeedRecordsData {
    id: number;
    animal_id: number;
    animal: {
        id: number;
        ear_number: string;
        sex: 'M' | 'F';
    };
    record_date: string;
    feed_type: string;
    quantity_kg: number;
    cost: number;
}

interface Animal {
    id: number;
    ear_number: string;
    sex: 'M' | 'F';
}

interface Props {
    feedRecords: {
        data: FeedRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals: Animal[];
}

export default function FeedRecordsIndex({ feedRecords, animals }: Props) {
    const { t } = useTranslation();
    const [openModal, setOpenModal] = useState(false);
    const totalCost = feedRecords.data.reduce((sum, record) => sum + Number(record.cost), 0);
    const totalQuantity = feedRecords.data.reduce((sum, record) => sum + Number(record.quantity_kg), 0);

    return (
        <AppLayout breadcrumbs={[{ title: t('nav.feed_tracking'), href: '/feed-records' }]}>
            <Head title={t('nav.feed_tracking')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('nav.feed_tracking')}
                    </h1>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setOpenModal(true)}
                            className="flex items-center gap-2"
                        >
                            <Plus className="w-4 h-4" />
                            {t('feed.add_feed_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">← {t('feed.back_to_animals')}</Button>
                        </Link>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">{t('feed.total_records')}</p>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {feedRecords.total}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">{t('feed.total_feed')}</p>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {totalQuantity.toFixed(0)}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">{t('feed.total_cost')}</p>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            ${totalCost.toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* Table */}
                <div className="rounded-lg border border-border overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full divide-y divide-border">
                            <thead className="bg-muted">
                                <tr className="text-left text-sm font-semibold text-foreground">
                                    <th className="px-6 py-3">{t('feed.animal_id')}</th>
                                    <th className="px-6 py-3">{t('feed.animal_sex')}</th>
                                    <th className="px-6 py-3">{t('feed.record_date')}</th>
                                    <th className="px-6 py-3">{t('feed.feed_type')}</th>
                                    <th className="px-6 py-3">{t('feed.quantity')}</th>
                                    <th className="px-6 py-3">{t('feed.cost')}</th>
                                    <th className="px-6 py-3">{t('animals.actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {feedRecords.data && feedRecords.data.length > 0 ? (
                                    feedRecords.data.map((record) => (
                                        <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-foreground">
                                                {record.animal.ear_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {record.animal.sex === 'M' ? `♂ ${t('feed.male')}` : `♀ ${t('feed.female')}`}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {new Date(record.record_date).toLocaleDateString(document.documentElement.lang || 'en-US', {
                                                    year: 'numeric',
                                                    month: 'short',
                                                    day: 'numeric',
                                                })}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {record.feed_type}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-foreground">
                                                {Number(record.quantity_kg).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-muted-foreground">
                                                ${Number(record.cost).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <Link href={`/animals/${record.animal_id}`}>
                                                    <Button variant="secondary" size="sm">
                                                        {t('feed.view_animal')}
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            {t('feed.no_records')}
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Info */}
                <div className="text-sm text-muted-foreground">
                    {t('feed.showing', { showing: feedRecords.data.length, total: feedRecords.total })}
                </div>

                {/* Add Feed Record Modal */}
                <AddFeedRecordModal 
                    open={openModal} 
                    onOpenChange={setOpenModal}
                    animals={animals}
                />
            </div>
        </AppLayout>
    );
}
