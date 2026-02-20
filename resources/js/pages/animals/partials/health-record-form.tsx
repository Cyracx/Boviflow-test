import { useForm } from '@inertiajs/react';
import React from 'react';
import InputError from '@/components/input-error';

export default function HealthRecordForm({ animalId }: { animalId: number }) {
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
        <form onSubmit={submit} className="space-y-4 bg-white p-6 shadow-sm sm:rounded-lg border border-gray-200">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Add Health Record</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="record_date" className="block text-sm font-medium text-gray-700">Date</label>
                    <input 
                        id="record_date" 
                        type="date" 
                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                        value={data.record_date} 
                        onChange={e => setData('record_date', e.target.value)} 
                        required 
                    />
                    <InputError message={errors.record_date} className="mt-2" />
                </div>

                <div>
                    <label htmlFor="type" className="block text-sm font-medium text-gray-700">Type</label>
                    <select 
                        id="type"
                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                        value={data.type} 
                        onChange={e => setData('type', e.target.value)}
                    >
                        <option value="vaccine">Vaccine</option>
                        <option value="dewormer">Dewormer</option>
                        <option value="vitamin">Vitamin</option>
                        <option value="treatment">Treatment</option>
                    </select>
                    <InputError message={errors.type} className="mt-2" />
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="medication_name" className="block text-sm font-medium text-gray-700">Medication Name</label>
                    <input 
                        id="medication_name" 
                        type="text" 
                        className="mt-1 block w-full border-gray-300 focus:border-indigo-500 focus:ring-indigo-500 rounded-md shadow-sm"
                        value={data.medication_name} 
                        onChange={e => setData('medication_name', e.target.value)} 
                        required 
                    />
                    <InputError message={errors.medication_name} className="mt-2" />
                </div>

                <div>
                    <label htmlFor="cost" className="block text-sm font-medium text-gray-700">Cost ($)</label>
                    <input 
                        id="cost" 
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
                    className="inline-flex items-center px-4 py-2 bg-gray-800 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-gray-700 active:bg-gray-900 focus:outline-none focus:border-gray-900 focus:ring ring-gray-300 disabled:opacity-25 transition ease-in-out duration-150"
                >
                    Save Health Record
                </button>
            </div>
        </form>
    );
}