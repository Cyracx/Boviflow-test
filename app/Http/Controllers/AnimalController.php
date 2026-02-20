<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AnimalController extends Controller
{
    public function index()
    {
        $animals = Animal::orderBy('created_at', 'desc')->paginate(15);

        return Inertia::render('Animals/Index', [
            'animals' => $animals
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'ear_number' => 'required|string|unique:animals,ear_number|max:50',
            'birth_date' => 'required|date|before_or_equal:today',
            'birth_weight' => 'required|numeric|min:1',
            'weaning_weight' => 'nullable|numeric|min:1',
            'one_year_weight' => 'nullable|numeric|min:1',
            'current_weight' => 'nullable|numeric|min:1',
            'status' => 'required|in:active,sold,deceased',
        ]);

        Animal::create($validated);

        return redirect()->back();
    }
}