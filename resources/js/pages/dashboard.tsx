import { Head, Link } from '@inertiajs/react';
import { Heart, Baby, BarChart3, CheckCircle, DollarSign, Weight, TrendingUp, FileText } from 'lucide-react';
import { useState } from 'react';
import CircularProgressChart from '@/components/circular-progress-chart';
import CreateAnimalModal from '@/components/create-animal-modal';
import { Badge } from '@/components/ui/badge';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface Props {
    animals: Animal[];
}

export default function Dashboard({ animals }: Props) {
    const { t } = useTranslation();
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

    // Upcoming important dates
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
        <AppLayout breadcrumbs={[{ title: t('nav.dashboard'), href: '/dashboard' }]}>
            <Head title={t('nav.dashboard')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-8">
                
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-foreground">{t('nav.dashboard')}</h1>
                    <p className="text-muted-foreground mt-2">{t('dashboard.subtitle')}</p>
                </div>

                {/* Global Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Total Inventory */}
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">{t('dashboard.total_animals')}</p>
                            <BarChart3 className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{totalInventory}</p>
                        <p className="text-sm text-muted-foreground mt-1">{t('dashboard.heads')}</p>
                    </div>

                    {/* Active Animals */}
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">{t('dashboard.active')}</p>
                            <CheckCircle className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{activeAnimals}</p>
                        <p className="text-sm text-muted-foreground mt-1">{totalInventory > 0 ? ((activeAnimals / totalInventory) * 100).toFixed(0) : 0}% {t('dashboard.of_total')}</p>
                    </div>

                    {/* Total Cost */}
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">{t('dashboard.total_investment')}</p>
                            <DollarSign className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-3xl font-bold text-foreground">${totalFarmInvestment.toFixed(0)}</p>
                        <p className="text-sm text-muted-foreground mt-1">${totalInventory > 0 ? (totalFarmInvestment / totalInventory).toFixed(2) : 0}/{t('dashboard.per_animal')}</p>
                    </div>

                    {/* Average Weight */}
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <div className="flex items-center justify-between mb-4">
                            <p className="text-xs font-medium text-muted-foreground uppercase">{t('dashboard.average_weight')}</p>
                            <Weight className="w-5 h-5 text-muted-foreground" />
                        </div>
                        <p className="text-4xl font-bold text-foreground">{averageWeight}</p>
                        <p className="text-sm text-muted-foreground mt-1">{t('dashboard.kg_per_animal')}</p>
                    </div>
                </div>

                {/* Herd Composition & Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Gender Distribution */}
                    <div className="lg:col-span-2 rounded-lg border border-border p-6 bg-card">
                        <h3 className="text-lg font-bold text-foreground mb-6">{t('dashboard.herd_composition')}</h3>
                        {totalInventory > 0 ? (
                            <div className="grid grid-cols-2 gap-6">
                                <CircularProgressChart
                                    percentage={(maleProportion / totalInventory) * 100}
                                    label={t('dashboard.males')}
                                    count={maleProportion}
                                    strokeColor="#0066cc"
                                />
                                <CircularProgressChart
                                    percentage={(femaleProportion / totalInventory) * 100}
                                    label={t('dashboard.females')}
                                    count={femaleProportion}
                                    strokeColor="#8b5cf6"
                                />
                            </div>
                        ) : (
                            <div className="text-center text-muted-foreground py-8">
                                <p>{t('dashboard.no_animals_inventory')}</p>
                            </div>
                        )}
                    </div>

                    {/* Quick Actions */}
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('dashboard.quick_actions')}</h3>
                        <div className="space-y-3">
                            <button
                                onClick={() => setOpenCreateModal(true)}
                                className="w-full px-4 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-lg transition text-sm"
                            >
                                {t('animals.add_new')}
                            </button>
                            <Link 
                                href="/animals"
                                className="block w-full px-4 py-3 border border-border text-foreground hover:bg-muted font-semibold rounded-lg transition text-center text-sm"
                            >
                                {t('dashboard.view_all')}
                            </Link>
                            <Link 
                                href="/analytics"
                                className="flex w-full px-4 py-3 border border-primary/50 text-primary hover:bg-primary/5 font-semibold rounded-lg transition justify-center gap-2"
                            >
                                <TrendingUp className="w-4 h-4" />
                                {t('nav.analytics')}
                            </Link>
                            <Link 
                                href="/reports"
                                className="flex w-full px-4 py-3 border border-border text-foreground hover:bg-muted font-semibold rounded-lg transition justify-center gap-2"
                            >
                                <FileText className="w-4 h-4" />
                                {t('nav.reports')}
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Upcoming Events & Alerts */}
                {upcomingEvents.length > 0 && (
                    <div className="rounded-lg border border-border p-6 bg-card">
                        <h3 className="text-lg font-bold text-foreground mb-4">{t('dashboard.upcoming_events')}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {upcomingEvents.map((event) => (
                                <div 
                                    key={event.id} 
                                    className="p-4 rounded-lg border border-border hover:border-primary/50 transition"
                                >
                                    <p className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                                        {event.type === 'calving' ? (
                                            <><Heart className="w-4 h-4 text-muted-foreground" /> {t('dashboard.calving')}</>
                                        ) : (
                                            <><Baby className="w-4 h-4 text-muted-foreground" /> {t('dashboard.insemination')}</>
                                        )}
                                    </p>
                                    <p className="text-lg font-bold text-foreground mt-1">{event.ear}</p>
                                    <p className="text-xs text-muted-foreground mt-2">
                                        {event.date.toLocaleDateString(document.documentElement.lang || 'en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Recent Animals */}
                <div className="rounded-lg border border-border p-6 bg-card overflow-hidden">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-foreground">{t('dashboard.recent_animals')}</h3>
                        <Link href="/animals" className="text-muted-foreground hover:text-foreground font-medium text-sm">
                            {t('dashboard.view_all')} →
                        </Link>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead>
                                <tr className="text-left font-semibold border-b-2 border-primary/20 bg-linear-to-r from-primary/5 to-transparent">
                                    <th className="px-6 py-4 text-foreground">{t('animals.id')}</th>
                                    <th className="px-6 py-4 text-foreground">{t('animals.sex')}</th>
                                    <th className="px-6 py-4 text-right text-foreground">{t('dashboard.weight')}</th>
                                    <th className="px-6 py-4 text-right text-foreground">{t('animals.cost')}</th>
                                    <th className="px-6 py-4 text-foreground">{t('animals.status')}</th>
                                    <th className="px-6 py-4 text-center text-foreground">{t('dashboard.details')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border/50">
                                {animals.slice(0, 5).length > 0 ? (
                                    animals.slice(0, 5).map((animal) => {
                                        const currentWeight = Number(animal.current_weight) || 0;
                                        const birthWeight = Number(animal.birth_weight) || 0;
                                        const totalCost = Number(animal.total_cost) || 0;
                                        return (
                                        <tr key={animal.id} className="hover:bg-primary/3 transition-colors duration-200 border-b border-border/30">
                                            <td className="px-6 py-5 whitespace-nowrap font-semibold text-foreground">
                                                {animal.ear_number}
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-muted-foreground text-lg">
                                                {animal.sex === 'M' ? '♂' : '♀'}
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right font-medium text-foreground">
                                                {currentWeight > 0 ? `${currentWeight.toFixed(0)}` : (birthWeight > 0 ? `${birthWeight.toFixed(0)}` : '—')} <span className="text-xs text-muted-foreground">kg</span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-right">
                                                <span className="inline-block px-3 py-1 rounded-full bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 font-medium text-xs">
                                                    ${totalCost.toFixed(0)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap">
                                                {animal.status === 'active' && <Badge className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400">{t('animals.active')}</Badge>}
                                                {animal.status === 'sold' && <Badge variant="secondary">{t('animals.sold')}</Badge>}
                                                {animal.status === 'deceased' && <Badge variant="destructive">{t('animals.deceased')}</Badge>}
                                            </td>
                                            <td className="px-6 py-5 whitespace-nowrap text-center">
                                                <Link href={`/animals/${animal.id}`} className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary hover:text-primary/80 transition-all duration-200">
                                                    <span className="text-lg">→</span>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                                            {t('dashboard.empty_animals')}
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
