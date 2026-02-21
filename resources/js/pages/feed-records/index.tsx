import { Head, Link } from '@inertiajs/react';
import React from 'react';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';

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

interface Props {
    feedRecords: {
        data: FeedRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
}

export default function FeedRecordsIndex({ feedRecords }: Props) {
    const totalCost = feedRecords.data.reduce((sum, record) => sum + Number(record.cost), 0);
    const totalQuantity = feedRecords.data.reduce((sum, record) => sum + Number(record.quantity_kg), 0);

    return (
        <AppLayout breadcrumbs={[{ title: 'Feed Tracking', href: '/feed-records' }]}>
            <Head title="Feed Tracking" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-foreground">
                        Feed Tracking
                    </h1>
                    <Link href="/animals" className="block">
                        <Button variant="secondary">← Back to Animals</Button>
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">Total Records</p>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {feedRecords.total}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">Total Feed (kg)</p>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {totalQuantity.toFixed(0)}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <p className="text-xs font-medium text-muted-foreground uppercase">Total Cost</p>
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
                                    <th className="px-6 py-3">Animal ID</th>
                                    <th className="px-6 py-3">Animal Sex</th>
                                    <th className="px-6 py-3">Record Date</th>
                                    <th className="px-6 py-3">Feed Type</th>
                                    <th className="px-6 py-3">Quantity (kg)</th>
                                    <th className="px-6 py-3">Cost ($)</th>
                                    <th className="px-6 py-3">Actions</th>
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
                                                {record.animal.sex === 'M' ? '♂ Male' : '♀ Female'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {new Date(record.record_date).toLocaleDateString('en-US', {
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
                                                        View Animal
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            No feed records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Info */}
                <div className="text-sm text-muted-foreground">
                    Showing {feedRecords.data.length} of {feedRecords.total} records
                </div>
            </div>
        </AppLayout>
    );
}
