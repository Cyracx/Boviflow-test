<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\HealthRecord;
use App\Http\Requests\StoreHealthRecordRequest;
use App\Http\Requests\UpdateHealthRecordRequest;
use Illuminate\Http\RedirectResponse;

class HealthRecordController extends Controller
{
    public function store(StoreHealthRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->healthRecords()->create($request->validated());

        return back()->with('success', 'Health record successfully added.');
    }

    public function update(UpdateHealthRecordRequest $request, HealthRecord $healthRecord): RedirectResponse
    {
        $healthRecord->update($request->validated());

        return back()->with('success', 'Health record successfully updated.');
    }

    public function destroy(HealthRecord $healthRecord): RedirectResponse
    {
        $healthRecord->delete();

        return back()->with('success', 'Health record successfully deleted.');
    }
}
