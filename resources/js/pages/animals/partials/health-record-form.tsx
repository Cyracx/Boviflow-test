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
        <form onSubmit={submit} className="space-y-5 rounded-lg border border-border p-6 bg-card">
            <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-base font-semibold text-foreground">{t('health.add_health_record')}</h2>
            </div>
            
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="record_date" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('common.date')}</label>
                        <input 
                            id="record_date" 
                            type="date" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.record_date} 
                            onChange={e => setData('record_date', e.target.value)} 
                            required 
                        />
                        <InputError message={errors.record_date} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <label htmlFor="type" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('common.type')}</label>
                        <select 
                            id="type"
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.type} 
                            onChange={e => setData('type', e.target.value)}
                        >
                            <option value="vaccine">{t('health.vaccine')}</option>
                            <option value="dewormer">{t('health.dewormer')}</option>
                            <option value="vitamin">{t('health.vitamin')}</option>
                            <option value="treatment">{t('health.treatment')}</option>
                        </select>
                        <InputError message={errors.type} className="mt-1 text-xs" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="medication_name" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('health.medication')}</label>
                        <input 
                            id="medication_name" 
                            type="text" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.medication_name} 
                            onChange={e => setData('medication_name', e.target.value)} 
                            placeholder="e.g., Pentacel®, Ivermectin"
                            required 
                        />
                        <InputError message={errors.medication_name} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <label htmlFor="cost" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('animals.cost')}</label>
                        <input 
                            id="cost" 
                            type="number" 
                            step="0.01" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.cost} 
                            onChange={e => setData('cost', Number(e.target.value))} 
                            placeholder="0.00"
                            required 
                        />
                        <InputError message={errors.cost} className="mt-1 text-xs" />
                    </div>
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