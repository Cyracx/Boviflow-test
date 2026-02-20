<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Http\Requests\StoreHealthRecordRequest;
use Illuminate\Http\RedirectResponse;

class HealthRecordController extends Controller
{
    public function store(StoreHealthRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->healthRecords()->create($request->validated());

        return back()->with('success', 'Health record successfully added.');
    }
}