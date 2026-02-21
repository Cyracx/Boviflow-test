import { Head, Link } from '@inertiajs/react';
import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
}

const getReproductiveStatus = (animal: ReproductiveAnimal) => {
    if (animal.calving_date) {
        const calvingDate = new Date(animal.calving_date);
        const today = new Date();
        if (calvingDate > today) {
            return { status: 'Expected Calving', variant: 'default' as const };
        } else {
            return { status: 'Calved', variant: 'secondary' as const };
        }
    }
    if (animal.insemination_date) {
        return { status: 'Inseminated', variant: 'secondary' as const };
    }
    if (animal.mating_date) {
        return { status: 'Mated', variant: 'secondary' as const };
    }
    return { status: 'No Record', variant: 'outline' as const };
};

export default function ReproductiveControlIndex({ animals }: Props) {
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
        <AppLayout breadcrumbs={[{ title: 'Reproductive Control', href: '/reproductive-control' }]}>
            <Head title="Reproductive Control" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-foreground">
                        Reproductive Control
                    </h1>
                    <Link href="/animals" className="block">
                        <Button variant="secondary">← Back to Animals</Button>
                    </Link>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">Total Animals</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {animals.total}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">Calving Expected</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {calvingExpected}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">Inseminated</h3>
                        <p className="text-4xl font-bold text-foreground mt-2">
                            {inseminated}
                        </p>
                    </div>

                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-xs font-medium text-muted-foreground uppercase">Mated</h3>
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
                                    <th className="px-6 py-3">ID</th>
                                    <th className="px-6 py-3">Sex</th>
                                    <th className="px-6 py-3">Mating Date</th>
                                    <th className="px-6 py-3">Insemination Date</th>
                                    <th className="px-6 py-3">Calving Date</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {animals.data && animals.data.length > 0 ? (
                                    animals.data.map((animal) => {
                                        const reprStatus = getReproductiveStatus(animal);
                                        return (
                                            <tr key={animal.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-6 py-4 text-sm font-medium">
                                                    {animal.ear_number}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-muted-foreground">
                                                    {animal.sex === 'M' ? '♂ Male' : '♀ Female'}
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
                                                            View Details
                                                        </Button>
                                                    </Link>
                                                </td>
                                            </tr>
                                        );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-8 text-center">
                                            <p className="text-muted-foreground">No animals with reproductive records yet.</p>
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
