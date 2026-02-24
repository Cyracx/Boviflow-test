import { Head, Link } from '@inertiajs/react';
import { Download, Upload } from 'lucide-react';
import { useState } from 'react';
import AnimalImportDialog from '@/components/animal-import-dialog';
import CreateAnimalModal from '@/components/create-animal-modal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useTranslation } from '@/hooks/use-translation';
import AppLayout from '@/layouts/app-layout';
import type { Animal } from '@/types/animal';

interface Props {
    animals: Animal[];
}

export default function Index({ animals }: Props) {
    const [openCreateModal, setOpenCreateModal] = useState(false);
    const [openImportDialog, setOpenImportDialog] = useState(false);
    const [downloadingExcel, setDownloadingExcel] = useState(false);
    const { t } = useTranslation();
    const { addToast } = useToast();

    const handleExcelDownload = async () => {
        setDownloadingExcel(true);
        try {
            const response = await fetch('/animals/export');
            if (!response.ok) throw new Error('Download failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `animales_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);
        } catch (error) {
            console.error('Download error:', error);
            addToast({
                message: t('animals.download_error'),
                type: 'error',
            });
        } finally {
            setDownloadingExcel(false);
        }
    };

    return (
        <AppLayout breadcrumbs={[{ title: t('animals.title'), href: '/animals' }]}>
            <Head title={t('animals.title')} />

            <div className="py-8 px-4 sm:px-6 lg:px-8 space-y-6">
                
                {/* Header with Button */}
                <div className="flex justify-between items-center gap-4">
                    <h1 className="text-3xl font-bold text-foreground">{t('animals.title')}</h1>
                    <div className="flex gap-2">
                        <Button 
                            onClick={() => setOpenImportDialog(true)} 
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            <Upload className="w-4 h-4" />
                            {t('animals.import')}
                        </Button>
                        <Button 
                            onClick={handleExcelDownload} 
                            disabled={downloadingExcel}
                            variant="outline"
                            className="flex items-center gap-2"
                        >
                            <Download className="w-4 h-4" />
                            {downloadingExcel ? t('common.loading') : t('animals.export')}
                        </Button>
                        <Button onClick={() => setOpenCreateModal(true)}>{t('animals.add_new')}</Button>
                    </div>
                </div>

                {/* Livestock Inventory Table */}
                <div className="overflow-hidden rounded-lg border border-border">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-muted">
                                <tr className="text-left text-xs font-semibold">
                                    <th className="px-4 py-2">{t('animals.id')}</th>
                                    <th className="px-4 py-2">{t('animals.sex')}</th>
                                    <th className="px-4 py-2">{t('animals.birth_date')}</th>
                                    <th className="px-4 py-2">{t('animals.birth_wt')}</th>
                                    <th className="px-4 py-2">{t('animals.weaning')}</th>
                                    <th className="px-4 py-2">{t('animals.one_yr_wt')}</th>
                                    <th className="px-4 py-2">{t('animals.current')}</th>
                                    <th className="px-4 py-2">{t('animals.daily_gain')}</th>
                                    <th className="px-4 py-2">{t('animals.mating')}</th>
                                    <th className="px-4 py-2">{t('animals.insemination')}</th>
                                    <th className="px-4 py-2">{t('animals.calving')}</th>
                                    <th className="px-4 py-2">{t('animals.cost')}</th>
                                    <th className="px-4 py-2">{t('animals.status')}</th>
                                    <th className="px-4 py-2">{t('animals.actions')}</th>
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
                                                {animal.status === 'active' && <Badge>{t('animals.active')}</Badge>}
                                                {animal.status === 'sold' && <Badge variant="secondary">{t('animals.sold')}</Badge>}
                                                {animal.status === 'deceased' && <Badge variant="destructive">{t('animals.deceased')}</Badge>}
                                            </td>
                                            <td className="px-4 py-3 text-xs">
                                                <Link href={`/animals/${animal.id}`}>
                                                    <Button variant="secondary" size="sm">
                                                        {t('animals.actions')}
                                                    </Button>
                                                </Link>
                                            </td>
                                        </tr>
                                    );
                                    })
                                ) : (
                                    <tr>
                                        <td colSpan={14} className="px-6 py-8 text-center">
                                            <p className="text-muted-foreground">{t('animals_extra.no_animals_yet')}</p>
                                            <button
                                                onClick={() => setOpenCreateModal(true)}
                                                className="text-muted-foreground hover:text-foreground font-medium mt-2"
                                            >
                                                {t('animals_extra.add_first_animal')}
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
            <AnimalImportDialog 
                isOpen={openImportDialog} 
                onClose={() => setOpenImportDialog(false)}
                onSuccess={() => window.location.reload()}
            />
        </AppLayout>
    );
}
