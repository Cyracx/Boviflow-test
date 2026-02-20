import { Head, Link } from '@inertiajs/react';
import React from 'react';
import AppLayout from '@/layouts/app-layout'; // Asegúrate de que esta ruta coincida con tu layout

// Types
interface Animal {
    id: number;
    ear_number: string;
    birth_date: string;
    birth_weight: number;
    current_weight: number | null;
    status: string;
    daily_weight_gain: number;
    total_cost: number;
}

interface Props {
    animals: Animal[];
}

export default function Dashboard({ animals }: Props) {
    // Cálculos globales para la granja
    const totalInventory = animals.length;
    const totalFarmInvestment = animals.reduce((sum, animal) => sum + Number(animal.total_cost), 0);
    const activeAnimals = animals.filter(a => a.status === 'active').length;

    return (
        <AppLayout breadcrumbs={[{ title: 'Farm Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="py-8 max-w-7xl mx-auto sm:px-6 lg:px-8 space-y-6">
                
                {/* 1. Global Metrics (Cost Structure & Inventory) */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Inventory</h3>
                        <p className="text-4xl font-black text-gray-900 mt-2">{totalInventory} <span className="text-lg font-medium text-gray-400">heads</span></p>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Active Animals</h3>
                        <p className="text-4xl font-black text-blue-600 mt-2">{activeAnimals}</p>
                    </div>

                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 border border-gray-200">
                        <h3 className="text-gray-500 text-sm font-medium uppercase tracking-wider">Total Cost Structure</h3>
                        <p className="text-4xl font-black text-rose-600 mt-2">
                            <span className="text-lg text-gray-400 font-medium">$</span>{totalFarmInvestment.toFixed(2)}
                        </p>
                    </div>
                </div>

                {/* 2. Animal Inventory Table */}
                <div className="bg-white shadow-sm sm:rounded-lg border border-gray-200 overflow-hidden mt-8">
                    <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
                        <h3 className="text-lg font-bold text-gray-900">Livestock Inventory & Parameters</h3>
                        <button className="px-4 py-2 bg-gray-800 text-white text-sm font-medium rounded-md hover:bg-gray-700 transition">
                            + Add New Animal
                        </button>
                    </div>
                    
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-white">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ear Tag (ID)</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Birth Weight</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Current W.</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Daily Gain</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Accumulated Cost</th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {animals.length > 0 ? (
                                    animals.map((animal) => (
                                        <tr key={animal.id} className="hover:bg-gray-50 transition">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-gray-900">
                                                {animal.ear_number}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                    animal.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                    {animal.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 text-right">
                                                {animal.birth_weight} kg
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                                                {animal.current_weight ? `${animal.current_weight} kg` : '--'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-emerald-600 font-medium text-right">
                                                {animal.daily_weight_gain} kg/d
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-rose-600 font-medium text-right">
                                                ${animal.total_cost}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                                                {/* Este link llevará a la vista individual (show.tsx) que armamos antes para ver sus historiales */}
                                                <Link href={`/animals/${animal.id}`} className="text-indigo-600 hover:text-indigo-900">
                                                    Manage Records &rarr;
                                                </Link>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-12 whitespace-nowrap text-sm text-gray-500 text-center italic">
                                            No animals in inventory yet. Add your first animal to start tracking.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

            </div>
        </AppLayout>
    );
}