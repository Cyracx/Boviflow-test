<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Http\Requests\StoreReproductiveRecordRequest;
use Illuminate\Http\RedirectResponse;

class ReproductiveRecordController extends Controller
{
    public function store(StoreReproductiveRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->reproductiveRecords()->create($request->validated());

        return back()->with('success', 'Reproductive record successfully added.');
    }
}
