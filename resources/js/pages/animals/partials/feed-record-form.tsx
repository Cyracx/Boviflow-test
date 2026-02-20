import { useForm } from '@inertiajs/react';
import React from 'react';
import InputError from '@/components/input-error';

export default function FeedRecordForm({ animalId }: { animalId: number }) {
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
        <form onSubmit={submit} className="space-y-4 bg-white p-6 shadow-sm sm:rounded-lg border border-gray-200">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Feed Consumption</h2>
            
            <div>
                <label htmlFor="feed_date" className="block text-sm font-medium text-gray-700">Date</label>
                <input 
                    id="feed_date" 
                    type="date" 
                    className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                    value={data.record_date} 
                    onChange={e => setData('record_date', e.target.value)} 
                    required 
                />
                <InputError message={errors.record_date} className="mt-2" />
            </div>

            <div>
                <label htmlFor="feed_type" className="block text-sm font-medium text-gray-700">Feed Type / Formula</label>
                <input 
                    id="feed_type" 
                    type="text" 
                    className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                    value={data.feed_type} 
                    onChange={e => setData('feed_type', e.target.value)} 
                    required 
                />
                <InputError message={errors.feed_type} className="mt-2" />
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="quantity_kg" className="block text-sm font-medium text-gray-700">Quantity (kg)</label>
                    <input 
                        id="quantity_kg" 
                        type="number" 
                        step="0.01" 
                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                        value={data.quantity_kg} 
                        onChange={e => setData('quantity_kg', Number(e.target.value))} 
                        required 
                    />
                    <InputError message={errors.quantity_kg} className="mt-2" />
                </div>
                <div>
                    <label htmlFor="feed_cost" className="block text-sm font-medium text-gray-700">Cost ($)</label>
                    <input 
                        id="feed_cost" 
                        type="number" 
                        step="0.01" 
                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                        value={data.cost} 
                        onChange={e => setData('cost', Number(e.target.value))} 
                        required 
                    />
                    <InputError message={errors.cost} className="mt-2" />
                </div>
            </div>

            <div className="flex justify-end pt-4">
                <button 
                    type="submit" 
                    disabled={processing}
                    className="inline-flex items-center px-4 py-2 bg-white border border-gray-300 rounded-md font-semibold text-xs text-gray-700 uppercase tracking-widest shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:opacity-25 transition ease-in-out duration-150"
                >
                    Save Feed Record
                </button>
            </div>
        </form>
    );
}