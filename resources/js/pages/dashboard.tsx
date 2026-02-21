import { Head, Link } from '@inertiajs/react';
import { Heart, Baby, BarChart3, CheckCircle, DollarSign, Weight } from 'lucide-react';
import React, { useState } from 'react';
import CircularProgressChart from '@/components/circular-progress-chart';
import CreateAnimalModal from '@/components/create-animal-modal';
import { Badge } from '@/components/ui/badge';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface Props {
    animals: Animal[];
}

export default function Dashboard({ animals }: Props) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    
    // Global farm calculations
    const totalInventory = animals.length;
    const totalFarmInvestment = animals.reduce((sum, animal) => {
        const cost = Number(animal.total_cost) || 0;
        return sum + (isNaN(cost) ? 0 : cost);
    }, 0);
    const activeAnimals = animals.filter(a => a.status === 'active').length;
    const maleProportion = animals.filter(a => a.sex === 'M').length;
    const femaleProportion = animals.filter(a => a.sex === 'F').length;
    const averageWeight = animals.length > 0 
        ? (animals.reduce((sum, a) => sum + (Number(a.current_weight) || Number(a.birth_weight) || 0), 0) / animals.length).toFixed(2)
        : '0.00';

    // Upcoming important dates (insemination, calving)
    const upcomingEvents = animals
        .filter(a => a.insemination_date || a.calving_date)
        .map(a => ({
            id: a.id,
            ear: a.ear_number,
            type: a.calving_date ? 'calving' : 'insemination',
            date: new Date(a.calving_date || a.insemination_date || ''),
        }))
        .sort((a, b) => a.date.getTime() - b.date.getTime())
        .slice(0, 3);

    return (
        <AppLayout breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8">
                
                {/* 1. Global Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Total Inventory */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Total Inventory</p>
                            <BarChart3 className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{totalInventory}</p>
                        <p className="text-sm text-muted-foreground mt-1">heads</p>
                    </div>

                    {/* Active Animals */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Active</p>
                            <CheckCircle className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{activeAnimals}</p>
                        <p className="text-sm text-muted-foreground mt-1">{((activeAnimals / totalInventory) * 100).toFixed(0)}% of total</p>
                    </div>

                    {/* Total Cost */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Total Cost</p>
                            <DollarSign className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">${totalFarmInvestment.toFixed(0)}</p>
                        <p className="text-sm text-muted-foreground mt-1">${(totalFarmInvestment / totalInventory || 0).toFixed(2)}/animal</p>
                    </div>

                    {/* Average Weight */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Avg Weight</p>
                            <Weight className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{averageWeight}</p>
                        <p className="text-sm text-muted-foreground mt-1">kg per animal</p>
                    </div>
                </div>

                {/* 2. Gender Distribution & Quick Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Gender Distribution */}
                    <div className="lg:col-span-2 rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-6">Herd Composition</h3>
                        {totalInventory > 0 ? (
                            <div className="grid grid-cols-2 gap-6">
                                <CircularProgressChart
                                    percentage={(maleProportion / totalInventory) * 100}
                                    label="Males"
                                    count={maleProportion}
                                    strokeColor="#0066cc"
                                />
                                <CircularProgressChart
                                    percentage={(femaleProportion / totalInventory) * 100}
                                    label="Females"
                                    count={femaleProportion}
                                    strokeColor="#8b5cf6"
                                />
                            </div>
                        ) : (
                            <div className="text-center text-muted-foreground py-8">
                                <p>No animals in inventory yet</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">Quick Actions</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => setOpenCreateModal(true)}
                                className="w-full px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition text-sm"
                            >
                                + Add New Animal
                            </button>
                            <Link 
                                href="/animals"
                                className="block w-full px-4 py-3 border border-border text-foreground hover:bg-muted font-semibold rounded-lg transition text-center text-sm"
                            >
                                View All Animals
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 3. Upcoming Events & Alerts */}
                {upcomingEvents.length > 0 && (
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4">Upcoming Events</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {upcomingEvents.map((event) => (
                                <div 
                                    key={event.id} 
                                    className="p-4 rounded-lg border border-border"
                                >
                                    <div>
                                        <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                            {event.type === 'calving' ? (
                                                <><Heart className="w-4 h-4" /> Calving</>
                                            ) : (
                                                <><Baby className="w-4 h-4" /> Insemination</>
                                            )}
                                        </p>
                                        <p className="text-lg font-bold text-foreground mt-1">{event.ear}</p>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            {event.date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* 4. Herd Overview */}
                <div className="rounded-lg border border-border p-6 overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-foreground">Herd Overview</h3>
                        <Link href="/animals" className="text-muted-foreground hover:text-foreground font-medium text-sm">
                            View All →
                        </Link>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-sm font-semibold">
                                    <th className="px-6 py-3">ID</th>
                                    <th className="px-6 py-3">Sex</th>
                                    <th className="px-6 py-3 text-right">Weight</th>
                                    <th className="px-6 py-3 text-right">Daily Gain</th>
                                    <th className="px-6 py-3 text-right">Cost</th>
                                    <th className="px-6 py-3">Status</th>
                                    <th className="px-6 py-3 text-center">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {animals.slice(0, 5).length > 0 ? (
                                    animals.slice(0, 5).map((animal) => {
                                        const currentWeight = Number(animal.current_weight) || 0;
                                        const birthWeight = Number(animal.birth_weight) || 0;
                                        const dailyGain = Number(animal.daily_weight_gain) || 0;
                                        const totalCost = Number(animal.total_cost) || 0;
                                        return (
                                        <tr key={animal.id} className="hover:bg-muted/50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                {animal.ear_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground">
                                                {animal.sex === 'M' ? '♂ Male' : '♀ Female'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-right">
                                                {currentWeight > 0 ? `${currentWeight.toFixed(0)} kg` : `${birthWeight > 0 ? birthWeight.toFixed(0) : '—'} kg`}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground text-right">
                                                {dailyGain > 0 ? dailyGain.toFixed(2) : '—'} kg/d
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-muted-foreground font-medium text-right">
                                                ${totalCost.toFixed(0)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {animal.status === 'active' && <Badge>Active</Badge>}
                                                {animal.status === 'sold' && <Badge variant="secondary">Sold</Badge>}
                                                {animal.status === 'deceased' && <Badge variant="destructive">Deceased</Badge>}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm">
                                                <Link href={`/animals/${animal.id}`} className="text-muted-foreground hover:text-foreground font-medium">
                                                    Details →
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 text-center text-muted-foreground text-sm">
                                            No animals yet. Start by adding your first animal!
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