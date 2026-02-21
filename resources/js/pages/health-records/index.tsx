import { Head, Link } from '@inertiajs/react';
import { Syringe, Bug, Pill, Heart } from 'lucide-react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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

interface Props {
    healthRecords: {
        data: HealthRecordsData[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
}

const typeLabels: Record<string, { label: string; icon: React.ReactNode }> = {
    vaccine: { label: 'Vaccine', icon: <Syringe className="w-4 h-4" /> },
    dewormer: { label: 'Dewormer', icon: <Bug className="w-4 h-4" /> },
    vitamin: { label: 'Vitamin', icon: <Pill className="w-4 h-4" /> },
    treatment: { label: 'Treatment', icon: <Heart className="w-4 h-4" /> },
};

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

export default function HealthRecordsIndex({ healthRecords }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: 'Health Records', href: '/health-records' }]}>
            <Head title="Health Records" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
                        <Heart className="w-8 h-8" />
                        Health Records
                    </h1>
                    <Link href="/animals" className="block">
                        <Button variant="secondary">← Back to Animals</Button>
                    </Link>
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
                                    <th className="px-6 py-3">Type</th>
                                    <th className="px-6 py-3">Medication</th>
                                    <th className="px-6 py-3">Next Dose</th>
                                    <th className="px-6 py-3">Cost ($)</th>
                                    <th className="px-6 py-3">Notes</th>
                                    <th className="px-6 py-3">Actions</th>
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
                                                {record.animal.sex === 'M' ? '♂ Male' : '♀ Female'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {new Date(record.record_date).toLocaleDateString('en-US', {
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
                                                    ? new Date(record.next_dose_date).toLocaleDateString('en-US', {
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
                                                        View Animal
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={9} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            No health records found.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Pagination Info */}
                <div className="text-sm text-muted-foreground">
                    Showing {healthRecords.data.length} of {healthRecords.total} records
                </div>
            </div>
        </AppLayout>
    );
}
