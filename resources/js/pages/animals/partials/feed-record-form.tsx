import { useForm } from '@inertiajs/react';
import { Tag } from 'lucide-react';
import React from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { useTranslation } from '@/hooks/use-translation';

export default function FeedRecordForm({ animalId }: { animalId: number }) {
    const { t } = useTranslation();
    const { data, setData, post, processing, errors, reset } = useForm({
        record_date: '',
        feed_type: '',
        quantity_kg: 0,
        cost: 0,
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('feed-records.store', animalId), {
            preserveScroll: true,
            onSuccess: () => reset(),
        });
    };

    return (
        <form onSubmit={submit} className="space-y-5 rounded-lg border border-border p-6 bg-card">
            <div className="flex items-center gap-2">
                <Tag className="w-5 h-5 text-muted-foreground" />
                <h2 className="text-base font-semibold text-foreground">{t('feed.add_feed_record')}</h2>
            </div>
            
            <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="feed_date" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('common.date')}</label>
                        <input 
                            id="feed_date" 
                            type="date" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.record_date} 
                            onChange={e => setData('record_date', e.target.value)} 
                            required 
                        />
                        <InputError message={errors.record_date} className="mt-1 text-xs" />
                    </div>
                    
                    <div>
                        <label htmlFor="feed_type" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('feed.feed_type')}</label>
                        <input 
                            id="feed_type" 
                            type="text" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.feed_type} 
                            onChange={e => setData('feed_type', e.target.value)}
                            placeholder="Maíz, Alfalfa, Balanceado"
                            required 
                        />
                        <InputError message={errors.feed_type} className="mt-1 text-xs" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label htmlFor="quantity_kg" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('feed.quantity_kg')}</label>
                        <input 
                            id="quantity_kg" 
                            type="number" 
                            step="0.01" 
                            className="w-full px-3 py-2.5 text-sm border border-input rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent bg-background"
                            value={data.quantity_kg} 
                            onChange={e => setData('quantity_kg', Number(e.target.value))}
                            placeholder="0.00"
                            required 
                        />
                        <InputError message={errors.quantity_kg} className="mt-1 text-xs" />
                    </div>
                    <div>
                        <label htmlFor="feed_cost" className="block text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">{t('animals.cost')}</label>
                        <input 
                            id="feed_cost" 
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