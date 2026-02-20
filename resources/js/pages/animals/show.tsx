import { Head } from '@inertiajs/react';
import React from 'react';
import AppLayout from '@/layouts/app-layout'; 
import type { Animal } from '@/types/animal';
import FeedRecordForm from './partials/feed-record-form';
import HealthRecordForm from './partials/health-record-form';

// Type definitions to keep TypeScript happy
interface HealthRecord {
    id: number;
    record_date: string;
    type: string;
    medication_name: string;
    cost: number;
}

interface FeedRecord {
    id: number;
    record_date: string;
    feed_type: string;
    quantity_kg: number;
    cost: number;
}

interface Animal {
    id: number;
    ear_number: string;
    daily_weight_gain: number;
    total_cost: number;
    health_records: HealthRecord[];
    feed_records: FeedRecord[];
}

interface Props {
    animal: Animal;
}

export default function Show({ animal }: Props) {
    return (
        <AppLayout breadcrumbs={[{ title: `Animal Dashboard - ${animal.ear_number}`, href: '#' }]}>
            <Head title={`Animal ${animal.ear_number}`} />

            <div className="max-w-7xl mx-auto py-8 sm:px-6 lg:px-8 space-y-6">
                
                {/* Metrics Dashboard */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Ear Number</h3>
                        <p className="text-4xl font-black text-gray-900 mt-2">{animal.ear_number}</p>
                    </div>
                    
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Daily Weight Gain</h3>
                        <p className="text-4xl font-black text-emerald-600 mt-2">
                            {animal.daily_weight_gain} <span className="text-lg text-gray-400 font-medium">kg/d</span>
                        </p>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Investment</h3>
                        <p className="text-4xl font-black text-rose-600 mt-2">
                            <span className="text-lg text-gray-400 font-medium">$</span>{animal.total_cost}
                        </p>
                    </div>
                </div>

                {/* Forms Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <HealthRecordForm animalId={animal.id} />
                    <FeedRecordForm animalId={animal.id} />
                </div>

                {/* History Tables Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
                    
                    {/* Health Records Table */}
                    <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900">Health Records History</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-white">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Medication</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {animal.health_records && animal.health_records.length > 0 ? (
                                        animal.health_records.map((record) => (
                                            <tr key={record.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {record.record_date}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 capitalize">
                                                    {record.type}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    {record.medication_name}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                                                    ${record.cost}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 whitespace-nowrap text-sm text-gray-500 text-center italic">
                                                No health records found for this animal.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Feed Records Table */}
                    <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                            <h3 className="text-lg font-bold text-gray-900">Feed Consumption History</h3>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-white">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Formula / Feed</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Cost</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {animal.feed_records && animal.feed_records.length > 0 ? (
                                        animal.feed_records.map((record) => (
                                            <tr key={record.id} className="hover:bg-gray-50">
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                    {record.record_date}
                                                </td>
                                                <td className="px-6 py-4 text-sm text-gray-900">
                                                    {record.feed_type}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                                                    {record.quantity_kg} kg
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right font-medium">
                                                    ${record.cost}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={4} className="px-6 py-8 whitespace-nowrap text-sm text-gray-500 text-center italic">
                                                No feed records found for this animal.
                                            </td>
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