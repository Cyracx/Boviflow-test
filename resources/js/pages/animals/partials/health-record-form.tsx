import { useForm } from '@inertiajs/react';
import { Heart } from 'lucide-react';
import React from 'react';
import { useTranslation } from '@/hooks/use-translation';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';

export default function HealthRecordForm({ animalId }: { animalId: number }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        record_date: '',
        type: 'vaccine',
        medication_name: '',
        cost: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('health-records.store', animalId), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-4 rounded-lg border border-border p-6 bg-muted/40">
            <div className="flex items-center gap-2 mb-4">
                <Heart className="w-5 h-5 text-red-500" />
                <h2 className="text-lg font-bold text-foreground">{t('common.add_record')} - {t('health.vaccine')}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label htmlFor="record_date" className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5">{t('common.date')}</label>
                    <input 
                        id="record_date" 
                        type="date" 
                        className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-background"
                        value={data.record_date} 
                        onChange={e => setData('record_date', e.target.value)} 
                        required 
                    />
                    <InputError message={errors.record_date} className="mt-1.5 text-xs" />
                </div>

                <div>
                    <label htmlFor="type" className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5">{t('common.type')}</label>
                    <select 
                        id="type"
                        className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-background"
                        value={data.type} 
                        onChange={e => setData('type', e.target.value)}
                    >
                        <option value="vaccine">{t('health.vaccine')}</option>
                        <option value="dewormer">{t('health.dewormer')}</option>
                        <option value="vitamin">{t('health.vitamin')}</option>
                        <option value="treatment">{t('health.treatment')}</option>
                    </select>
                    <InputError message={errors.type} className="mt-1.5 text-xs" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                    <label htmlFor="medication_name" className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5">{t('health.medication')}</label>
                    <input 
                        id="medication_name" 
                        type="text" 
                        className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-background"
                        value={data.medication_name} 
                        onChange={e => setData('medication_name', e.target.value)} 
                        placeholder="e.g., Pentacel®, Ivermectin"
                        required 
                    />
                    <InputError message={errors.medication_name} className="mt-1.5 text-xs" />
                </div>

                <div>
                    <label htmlFor="cost" className="block text-xs font-semibold text-muted-foreground uppercase mb-1.5">{t('animals.cost')}</label>
                    <input 
                        id="cost" 
                        type="number" 
                        step="0.01" 
                        className="w-full px-3 py-2 text-sm border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 bg-background"
                        value={data.cost} 
                        onChange={e => setData('cost', Number(e.target.value))} 
                        placeholder="0.00"
                        required 
                    />
                    <InputError message={errors.cost} className="mt-1.5 text-xs" />
                </div>
            </div>

            <div className="flex justify-end pt-2">
                <Button 
                    type="submit" 
                    disabled={processing}
                    className="text-sm"
                >
                    {processing ? t('common.saving') : t('buttons.save_record')}
                </Button>
            </div>
        </form>
    );
}