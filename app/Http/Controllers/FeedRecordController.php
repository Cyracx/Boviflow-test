<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Models\FeedRecord;
use App\Http\Requests\StoreFeedRecordRequest;
use App\Http\Requests\UpdateFeedRecordRequest;
use Illuminate\Http\RedirectResponse;

class FeedRecordController extends Controller
{
    public function store(StoreFeedRecordRequest $request, Animal $animal): RedirectResponse
    {
        $animal->feedRecords()->create($request->validated());

        return back()->with('success', 'Feed record successfully added.');
    }

    public function update(UpdateFeedRecordRequest $request, FeedRecord $feedRecord): RedirectResponse
    {
        $feedRecord->update($request->validated());

        return back()->with('success', 'Feed record successfully updated.');
    }

    public function destroy(FeedRecord $feedRecord): RedirectResponse
    {
        $feedRecord->delete();

        return back()->with('success', 'Feed record successfully deleted.');
    }
}
