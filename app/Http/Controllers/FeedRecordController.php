<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Http\Requests\StoreFeedRecordRequest;
use Illuminate\Http\RedirectResponse;

class FeedRecordController extends Controller
{
    public function store(StoreFeedRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->feedRecords()->create($request->validated());

        return back()->with('success', 'Feed record successfully added.');
    }
}