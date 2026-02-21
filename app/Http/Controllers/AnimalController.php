<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use App\Http\Requests\StoreAnimalRequest;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\RedirectResponse;

class AnimalController extends Controller
{
    public function index()
    {
        $animals = Animal::query()
            ->withSum('healthRecords', 'cost')
            ->withSum('feedRecords', 'cost')
            ->get()
            ->map(function ($animal) {
                $animal->total_cost = $animal->health_records_sum_cost + $animal->feed_records_sum_cost;
                return $animal;
            });

        return Inertia::render('animals/index', [
            'animals' => $animals
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('animals/create');
    }

    public function store(StoreAnimalRequest $request): RedirectResponse
    {
        Animal::create($request->validated());

        return redirect()->route('animals.index')->with('success', 'Animal created successfully.');
    }

    public function show(Animal $animal): Response
    {
        $animal->load([
            'healthRecords' => fn($query) => $query->orderBy('record_date', 'desc'),
            'feedRecords' => fn($query) => $query->orderBy('record_date', 'desc')
        ]);

        return Inertia::render('animals/show', [
            'animal' => $animal
        ]);
    }
}
