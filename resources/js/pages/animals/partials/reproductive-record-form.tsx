import { useForm } from '@inertiajs/react';
import { Baby } from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export default function ReproductiveRecordForm({ animalId }: { animalId: number }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        mating_date: '',
        insemination_date: '',
        calving_date: '',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('reproductive-records.store', animalId), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-5 rounded-lg border border-border p-6 bg-card">
            <div className="flex items-center gap-2">
                <Baby className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-base font-semibold text-foreground">{t('reproductive.title')}</h2>
            </div>
            
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                        <label htmlFor="mating_date" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('reproductive.table_mating_date')}</label>
                        <input 
                            id="mating_date" 
                            type="date" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.mating_date} 
                            onChange={e => setData('mating_date', e.target.value)} 
                        />
                        <InputError message={errors.mating_date} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <label htmlFor="insemination_date" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('reproductive.table_insemination_date')}</label>
                        <input 
                            id="insemination_date" 
                            type="date" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.insemination_date} 
                            onChange={e => setData('insemination_date', e.target.value)} 
                        />
                        <InputError message={errors.insemination_date} className="mt-1 text-xs" />
                    </div>

                    <div>
                        <label htmlFor="calving_date" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('reproductive.table_calving_date')}</label>
                        <input 
                            id="calving_date" 
                            type="date" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.calving_date} 
                            onChange={e => setData('calving_date', e.target.value)} 
                        />
                        <InputError message={errors.calving_date} className="mt-1 text-xs" />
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
