import { Head } from '@inertiajs/react';
import { Weight, Heart, Baby, TrendingUp, DollarSign, Calendar, Tag } from 'lucide-react';
import React from 'react';
import AppLayout from '@/layouts/app-layout'; 
import type { Animal } from '@/types/animal';
import FeedRecordForm from './partials/feed-record-form';
import HealthRecordForm from './partials/health-record-form';

interface Props {
    animal: Animal;
}

export default function Show({ animal }: Props) {
    // Calcular edad
    const birthDate = new Date(animal.birth_date);
    const today = new Date();
    const ageInMonths = (today.getFullYear() - birthDate.getFullYear()) * 12 + (today.getMonth() - birthDate.getMonth());
    
    const currentWeight = Number(animal.current_weight) || Number(animal.birth_weight) || 0;
    const totalCost = Number(animal.total_cost) || 0;
    const dailyGain = Number(animal.daily_weight_gain) || 0;
    
    return (
        <AppLayout breadcrumbs={[{ title: `Animal Dashboard - ${animal.ear_number}`, href: '#' }]}>
            <Head title={`Animal ${animal.ear_number}`} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8">
                
                {/* Header with Animal Info */}
                <div className="rounded-lg border border-border p-8 bg-muted/40">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Ear Number</p>
                            <p className="text-3xl font-bold text-foreground">{animal.ear_number}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Sex</p>
                            <p className="text-3xl font-bold text-foreground">{animal.sex === 'M' ? '♂ Male' : '♀ Female'}</p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Age</p>
                            <p className="text-3xl font-bold text-foreground">{ageInMonths} <span className="text-lg text-muted-foreground">months</span></p>
                        </div>
                        <div>
                            <p className="text-xs font-medium text-muted-foreground uppercase mb-2">Status</p>
                            <p className="text-3xl font-bold text-foreground capitalize">{animal.status === 'active' ? '✓ Active' : animal.status}</p>
                        </div>
                    </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Current Weight */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Current Weight</p>
                            <Weight className="w-5 h-5 text-blue-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">{currentWeight.toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground mt-1">kg</p>
                    </div>

                    {/* Daily Gain */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Daily Gain</p>
                            <TrendingUp className="w-5 h-5 text-purple-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">{dailyGain.toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground mt-1">kg/day</p>
                    </div>

                    {/* Investment */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Total Cost</p>
                            <DollarSign className="w-5 h-5 text-green-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">${totalCost.toFixed(0)}</p>
                        <p className="text-xs text-muted-foreground mt-1">USD</p>
                    </div>

                    {/* Birth Weight */}
                    <div className="rounded-lg border border-border p-6">
                        <div className="flex items-center justify-between mb-3">
                            <p className="text-xs font-medium text-muted-foreground uppercase">Birth Weight</p>
                            <Baby className="w-5 h-5 text-pink-500" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">{(Number(animal.birth_weight) || 0).toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground mt-1">kg</p>
                    </div>
                </div>

                {/* Reproductive Control */}
                {(animal.mating_date || animal.insemination_date || animal.calving_date) && (
                    <div className="rounded-lg border border-border p-6">
                        <h3 className="text-lg font-bold text-foreground mb-4 flex items-center gap-2">
                            <Heart className="w-5 h-5" /> Reproductive Control
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {animal.mating_date && (
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Last Mating</p>
                                    <p className="text-sm font-semibold text-foreground">{new Date(animal.mating_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                            )}
                            {animal.insemination_date && (
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Last Insemination</p>
                                    <p className="text-sm font-semibold text-foreground">{new Date(animal.insemination_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                            )}
                            {animal.calving_date && (
                                <div className="p-4 bg-muted rounded-lg">
                                    <p className="text-xs font-medium text-muted-foreground uppercase mb-1">Expected Calving</p>
                                    <p className="text-sm font-semibold text-foreground">{new Date(animal.calving_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Forms Section - Compact Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <HealthRecordForm animalId={animal.id} />
                    <FeedRecordForm animalId={animal.id} />
                </div>

                {/* History Tables Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    
                    {/* Health Records Table */}
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="px-6 py-4 border-b border-border bg-muted">
                            <h3 className="text-lg font-bold text-foreground flex items-center gap-2"><Heart className="w-5 h-5" /> Health Records</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-border">
                                <thead className="bg-muted">
                                    <tr>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Type</th>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Medication</th>
                                        <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {animal.health_records && animal.health_records.length > 0 ? (
                                        animal.health_records.map((record) => (
                                            <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-foreground">{new Date(record.record_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground capitalize">{record.type}</td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">{record.medication_name}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground text-right">${record.cost}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-xs text-muted-foreground italic">No health records</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Feed Records Table */}
                    <div className="rounded-lg border border-border overflow-hidden">
                        <div className="px-6 py-4 border-b border-border bg-muted">
                            <h3 className="text-lg font-bold text-foreground flex items-center gap-2"><Tag className="w-5 h-5" /> Feed Consumption</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="w-full divide-y divide-border">
                                <thead className="bg-muted">
                                    <tr>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Date</th>
                                        <th scope="col" className="px-4 py-2 text-left text-xs font-medium text-muted-foreground">Feed Type</th>
                                        <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">Qty (kg)</th>
                                        <th scope="col" className="px-4 py-2 text-right text-xs font-medium text-muted-foreground">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-border">
                                    {animal.feed_records && animal.feed_records.length > 0 ? (
                                        animal.feed_records.map((record) => (
                                            <tr key={record.id} className="hover:bg-muted/50 transition-colors">
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-foreground">{new Date(record.record_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</td>
                                                <td className="px-4 py-3 text-xs text-muted-foreground">{record.feed_type}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground text-right">{record.quantity_kg}</td>
                                                <td className="px-4 py-3 whitespace-nowrap text-xs text-muted-foreground text-right">${record.cost}</td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 text-center text-xs text-muted-foreground italic">No feed records</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </AppLayout>
    );
}