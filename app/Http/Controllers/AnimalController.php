<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Inertia\Inertia;
use Inertia\Response;

class AnimalController extends Controller
{

    public function show(Animal $animal): Response
    {
      
        $animal->load([
            'healthRecords' => fn ($query) => $query->orderBy('record_date', 'desc'),
            'feedRecords' => fn ($query) => $query->orderBy('record_date', 'desc')
        ]);

        return Inertia::render('Animals/Show', [
            'animal' => $animal
        ]);
    }
}