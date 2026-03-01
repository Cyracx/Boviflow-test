import { Head, Link } from '@inertiajs/react';
import React, { useState } from 'react';
import AddReproductiveRecordModal from '@/components/add-reproductive-record-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';

interface ReproductiveAnimal {
    id: number;
    ear_number: string;
    sex: 'M' | 'F';
    status: string;
    mating_date: string | null;
    insemination_date: string | null;
    calving_date: string | null;
}

interface Props {
    animals: {
        data: ReproductiveAnimal[];
        total: number;
        per_page: number;
        current_page: number;
        last_page: number;
    };
    animals_list?: Array<{id: number; ear_number: string; sex: 'M' | 'F'}>;
}

const getReproductiveStatus = (animal: ReproductiveAnimal, t: (key: string) => string) => {
    if (animal.calving_date) {
        const calvingDate = new Date(animal.calving_date);
        const today = new Date();
        if (calvingDate > today) {
            return { status: t('reproductive.status_expected_calving'), variant: 'default' as const };
        } else {
            return { status: t('reproductive.status_calved'), variant: 'secondary' as const };
        }
    }
    if (animal.insemination_date) {
        return { status: t('reproductive.status_inseminated'), variant: 'secondary' as const };
    }
    if (animal.mating_date) {
        return { status: t('reproductive.status_mated'), variant: 'secondary' as const };
    }
    return { status: t('reproductive.status_no_record'), variant: 'outline' as const };
};

export default function ReproductiveControlIndex({ animals, animals_list }: Props) {
    const { t } = useTranslation();
    const [showModal, setShowModal] = useState(false);

    const calvingExpected = animals.data.filter(a => {
        if (a.calving_date) {
            const calvingDate = new Date(a.calving_date);
            const today = new Date();
            return calvingDate > today;
        }
        return false;
    }).length;

    const inseminated = animals.data.filter(a => a.insemination_date && !a.calving_date).length;
    const mated = animals.data.filter(a => a.mating_date && !a.insemination_date).length;

    return (
        <AppLayout breadcrumbs={[{ title: t('reproductive.title'), href: '/reproductive-control' }]}>
            <Head title={t('reproductive.title')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-foreground">
                        {t('reproductive.title')}
                    </h1>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setShowModal(true)}
                        >
                            {t('reproductive.add_record')}
                        </Button>
                        <Link href="/animals" className="block">
                            <Button variant="secondary">{t('reproductive.back_to_animals')}</Button>
                        </Link>
                    </div>
                </div>

                {/* Modal */}
                <AddReproductiveRecordModal 
                    open={showModal} 
                    onOpenChange={setShowModal}
                    animals={animals_list || []}
                />

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">{t('reproductive.total_animals')}</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {animals.total}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">{t('reproductive.calving_expected')}</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {calvingExpected}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">{t('reproductive.inseminated')}</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {inseminated}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">{t('reproductive.mated')}</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {mated}
                        </p>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-sm font-semibold">
                                    <th className="px-6 py-3">{t('reproductive.table_id')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_sex')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_mating_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_insemination_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_calving_date')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_status')}</th>
                                    <th className="px-6 py-3">{t('reproductive.table_actions')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {animals.data && animals.data.length > 0 ? (
                                    animals.data.map((animal) => {
                                        const reprStatus = getReproductiveStatus(animal, t);
                                        return (
                                            <tr key={animal.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-4 text-sm font-medium">
                                                    {animal.ear_number}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {animal.sex === 'M' ? t('reproductive.male') : t('reproductive.female')}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {animal.mating_date
                                                        ? new Date(animal.mating_date).toLocaleDateString('en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {animal.insemination_date
                                                        ? new Date(animal.insemination_date).toLocaleDateString('en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {animal.calving_date
                                                        ? new Date(animal.calving_date).toLocaleDateString('en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : '—'}
                                                </td>
                                                <td className="px-6 py-4 text-sm">
                                                    <Badge variant={reprStatus.variant}>{reprStatus.status}</Badge>
                                                </td>
                                                <td className="px-6 py-4 text-sm">
                                                    <Link href={`/animals/${animal.id}`}>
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
                                        <td colSpan={7} className="px-6 py-8 text-center">
                                            <p className="text-muted-foreground">{t('reproductive.no_records')}</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
