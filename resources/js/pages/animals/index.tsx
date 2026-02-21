import { Head, Link } from '@inertiajs/react';
import React, { useState } from 'react';
import CreateAnimalModal from '@/components/create-animal-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface Props {
    animals: Animal[];
}

export default function Index({ animals }: Props) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    return (
        <AppLayout breadcrumbs={[{ title: 'Livestock Inventory', href: '/animals' }]}>
            <Head title="Livestock Inventory" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header with Button */}
                <div className="flex justify-between items-center">
                    <h1 className="text-3xl font-bold text-foreground">Livestock Inventory</h1>
                    <Button onClick={() => setOpenCreateModal(true)}>+ Add New Animal</Button>
                </div>

                {/* Livestock Inventory Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-xs font-semibold">
                                    <th className="px-4 py-2">ID</th>
                                    <th className="px-4 py-2">Sex</th>
                                    <th className="px-4 py-2">Birth Date</th>
                                    <th className="px-4 py-2">Birth Wt</th>
                                    <th className="px-4 py-2">Weaning</th>
                                    <th className="px-4 py-2">1Yr Wt</th>
                                    <th className="px-4 py-2">Current</th>
                                    <th className="px-4 py-2">Daily Gain</th>
                                    <th className="px-4 py-2">Mating</th>
                                    <th className="px-4 py-2">Insemination</th>
                                    <th className="px-4 py-2">Calving</th>
                                    <th className="px-4 py-2">Cost</th>
                                    <th className="px-4 py-2">Status</th>
                                    <th className="px-4 py-2">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {animals && animals.length > 0 ? (
                                    animals.map((animal) => {
                                        const birthWeight = Number(animal.birth_weight) || 0;
                                        const weaningWeight = Number(animal.weaning_weight) || 0;
                                        const oneYearWeight = Number(animal.one_year_weight) || 0;
                                        const currentWeight = Number(animal.current_weight) || 0;
                                        const dailyGain = Number(animal.daily_weight_gain) || 0;
                                        const totalCost = Number(animal.total_cost) || 0;
                                        return (
                                        <tr key={animal.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-4 py-3 text-xs font-medium">
                                                {animal.ear_number}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {animal.sex === 'M' ? '♂' : '♀'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {new Date(animal.birth_date).toLocaleDateString('en-US', { 
                                                    year: 'numeric', 
                                                    month: 'short', 
                                                    day: 'numeric' 
                                                })}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium">
                                                {birthWeight > 0 ? birthWeight.toFixed(1) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {weaningWeight > 0 ? weaningWeight.toFixed(1) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {oneYearWeight > 0 ? oneYearWeight.toFixed(1) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs font-medium">
                                                {currentWeight > 0 ? currentWeight.toFixed(1) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                {dailyGain > 0 ? dailyGain.toFixed(2) : '—'}
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                                                {animal.mating_date 
                                                    ? new Date(animal.mating_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                    : '—'
                                                }
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                                                {animal.insemination_date 
                                                    ? new Date(animal.insemination_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                    : '—'
                                                }
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">
                                                {animal.calving_date 
                                                    ? new Date(animal.calving_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
                                                    : '—'
                                                }
                                            </td>
                                            <td className="px-4 py-3 text-xs text-muted-foreground">
                                                ${totalCost.toFixed(0)}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                {animal.status === 'active' && <Badge>Active</Badge>}
                                                {animal.status === 'sold' && <Badge variant="secondary">Sold</Badge>}
                                                {animal.status === 'deceased' && <Badge variant="destructive">Deceased</Badge>}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <Link href={`/animals/${animal.id}`}>
                                                    <Button variant="secondary" size="sm">
                                                        View
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={14} className="px-6 py-8 text-center">
                                            <p className="text-muted-foreground">No animals in inventory yet.</p>
                                            <button
                                                onClick={() => setOpenCreateModal(true)}
                                                className="text-muted-foreground hover:text-foreground font-medium mt-2"
                                            >
                                                Add your first animal →
                                            </button>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            <CreateAnimalModal open={openCreateModal} onOpenChange={setOpenCreateModal} />
        </AppLayout>
    );
}
