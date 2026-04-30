<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\ReproductiveRecord;
use App\Http\Requests\StoreReproductiveRecordRequest;
use App\Http\Requests\UpdateReproductiveRecordRequest;
use Illuminate\Http\RedirectResponse;

class ReproductiveRecordController extends Controller
{
    public function store(StoreReproductiveRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->reproductiveRecords()->create($request->validated());

        return back()->with('success', 'Reproductive record successfully added.');
    }

    public function update(UpdateReproductiveRecordRequest $request, ReproductiveRecord $reproductiveRecord): RedirectResponse
    {
        $reproductiveRecord->update($request->validated());

        return back()->with('success', 'Reproductive record successfully updated.');
    }

    public function destroy(ReproductiveRecord $reproductiveRecord): RedirectResponse
    {
        $reproductiveRecord->delete();

        return back()->with('success', 'Reproductive record successfully deleted.');
    }
}
