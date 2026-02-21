import { Head, useForm } from '@inertiajs/react';
import React from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        ear_number: '',
        sex: 'M',
        birth_date: '',
        birth_weight: '',
        weaning_weight: '',
        one_year_weight: '',
        current_weight: '',
        current_weight_date: '',
        mating_date: '',
        insemination_date: '',
        calving_date: '',
        status: 'active',
    });

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        post(route('animals.store'));
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Add New Animal', href: '#' }]}>
            <Head title="Add New Animal" />

            <div className="max-w-4xl mx-auto py-8 sm:px-6 lg:px-8">
                <div className="rounded-lg border border-border p-6">
                    <h1 className="text-3xl font-bold text-foreground mb-8">Add New Animal to Inventory</h1>

                    <form onSubmit={submit} className="space-y-6">
                        {/* Basic Information */}
                        <div className="border-b border-border pb-6">
                            <h2 className="text-lg font-semibold text-foreground mb-4">Basic Information</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label htmlFor="ear_number" className="block text-sm font-medium text-muted-foreground">
                                        Ear Number
                                    </label>
                                    <Input
                                        id="ear_number"
                                        type="text"
                                        value={data.ear_number}
                                        onChange={e => setData('ear_number', e.target.value)}
                                        required
                                        placeholder="e.g., B-2026-001"
                                    />
                                    <InputError message={errors.ear_number} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="sex" className="block text-sm font-medium text-muted-foreground">
                                        Sex
                                    </label>
                                    <select
                                        id="sex"
                                        className="block w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.sex}
                                        onChange={e => setData('sex', e.target.value)}
                                    >
                                        <option value="M">Male (M)</option>
                                        <option value="F">Female (F)</option>
                                    </select>
                                    <InputError message={errors.sex} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="birth_date" className="block text-sm font-medium text-muted-foreground">
                                        Birth Date
                                    </label>
                                    <Input
                                        id="birth_date"
                                        type="date"
                                        value={data.birth_date}
                                        onChange={e => setData('birth_date', e.target.value)}
                                        required
                                    />
                                    <InputError message={errors.birth_date} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* Weight Records */}
                        <div className="border-b border-border pb-6">
                            <h2 className="text-lg font-semibold text-foreground mb-4">Weight Records (kg)</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label htmlFor="birth_weight" className="block text-sm font-medium text-muted-foreground">
                                        Birth Weight (required)
                                    </label>
                                    <Input
                                        id="birth_weight"
                                        type="number"
                                        step="0.01"
                                        value={data.birth_weight}
                                        onChange={e => setData('birth_weight', e.target.value)}
                                        required
                                        placeholder="0.00"
                                    />
                                    <InputError message={errors.birth_weight} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="weaning_weight" className="block text-sm font-medium text-muted-foreground">
                                        Weaning Weight
                                    </label>
                                    <Input
                                        id="weaning_weight"
                                        type="number"
                                        step="0.01"
                                        value={data.weaning_weight}
                                        onChange={e => setData('weaning_weight', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    <InputError message={errors.weaning_weight} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="one_year_weight" className="block text-sm font-medium text-muted-foreground">
                                        One Year Weight
                                    </label>
                                    <Input
                                        id="one_year_weight"
                                        type="number"
                                        step="0.01"
                                        value={data.one_year_weight}
                                        onChange={e => setData('one_year_weight', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    <InputError message={errors.one_year_weight} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="current_weight" className="block text-sm font-medium text-muted-foreground">
                                        Current Weight
                                    </label>
                                    <Input
                                        id="current_weight"
                                        type="number"
                                        step="0.01"
                                        value={data.current_weight}
                                        onChange={e => setData('current_weight', e.target.value)}
                                        placeholder="0.00"
                                    />
                                    <InputError message={errors.current_weight} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="current_weight_date" className="block text-sm font-medium text-muted-foreground">
                                        Current Weight Date
                                    </label>
                                    <Input
                                        id="current_weight_date"
                                        type="date"
                                        value={data.current_weight_date}
                                        onChange={e => setData('current_weight_date', e.target.value)}
                                    />
                                    <InputError message={errors.current_weight_date} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* Reproductive Control */}
                        <div className="border-b border-border pb-6">
                            <h2 className="text-lg font-semibold text-foreground mb-4">Reproductive Control</h2>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label htmlFor="mating_date" className="block text-sm font-medium text-muted-foreground">
                                        Mating Date
                                    </label>
                                    <Input
                                        id="mating_date"
                                        type="date"
                                        value={data.mating_date}
                                        onChange={e => setData('mating_date', e.target.value)}
                                    />
                                    <InputError message={errors.mating_date} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="insemination_date" className="block text-sm font-medium text-muted-foreground">
                                        Insemination Date
                                    </label>
                                    <Input
                                        id="insemination_date"
                                        type="date"
                                        value={data.insemination_date}
                                        onChange={e => setData('insemination_date', e.target.value)}
                                    />
                                    <InputError message={errors.insemination_date} className="mt-2" />
                                </div>

                                <div>
                                    <label htmlFor="calving_date" className="block text-sm font-medium text-muted-foreground">
                                        Calving Date
                                    </label>
                                    <Input
                                        id="calving_date"
                                        type="date"
                                        value={data.calving_date}
                                        onChange={e => setData('calving_date', e.target.value)}
                                    />
                                    <InputError message={errors.calving_date} className="mt-2" />
                                </div>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="pb-6">
                            <label htmlFor="status" className="block text-sm font-medium text-muted-foreground">
                                Status
                            </label>
                            <select
                                id="status"
                                className="block w-full rounded-md border border-border px-3 py-2 text-sm focus:border-indigo-500 focus:ring-indigo-500"
                                value={data.status}
                                onChange={e => setData('status', e.target.value)}
                            >
                                <option value="active">Active</option>
                                <option value="sold">Sold</option>
                                <option value="deceased">Deceased</option>
                            </select>
                            <InputError message={errors.status} className="mt-2" />
                        </div>

                        {/* Buttons */}
                        <div className="flex justify-end gap-4 pt-6">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => window.history.back()}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                disabled={processing}
                            >
                                {processing ? 'Saving...' : 'Create Animal'}
                            </Button>
                        </div>
                    </form>
                </div>
            </div>
        </AppLayout>
    );
}
