<?php

namespace App\Http\Controllers;

use App\Models\Animal;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

class GenealogyController extends Controller
{
    /**
     * Get genealogy tree for a specific animal
     */
    public function getTree(Animal $animal): Response
    {
        $tree = $this->buildGenealogyTree($animal);

        return response([
            'animal' => $animal,
            'tree' => $tree,
        ], 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Get parents of an animal
     */
    public function getParents(Animal $animal): Response
    {
        $parents = [];

        if ($animal->father_id) {
            $parents['father'] = $animal->father()->select('id', 'ear_number', 'sex', 'birth_date', 'current_weight')->first();
        }

        if ($animal->mother_id) {
            $parents['mother'] = $animal->mother()->select('id', 'ear_number', 'sex', 'birth_date', 'current_weight')->first();
        }

        return response($parents, 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Get all children of an animal
     */
    public function getChildren(Animal $animal): Response
    {
        $children = [];

        // Get offspring from this animal as father
        if ($animal->sex === 'M') {
            $children = Animal::where('father_id', $animal->id)
                ->where('farm_id', session('farm_id'))
                ->select('id', 'ear_number', 'sex', 'birth_date', 'current_weight', 'status')
                ->get()
                ->toArray();
        }

        // Get offspring from this animal as mother
        if ($animal->sex === 'F') {
            $children = Animal::where('mother_id', $animal->id)
                ->where('farm_id', session('farm_id'))
                ->select('id', 'ear_number', 'sex', 'birth_date', 'current_weight', 'status')
                ->get()
                ->toArray();
        }

        return response($children, 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Get siblings of an animal
     */
    public function getSiblings(Animal $animal): Response
    {
        $siblings = Animal::query()
            ->where('farm_id', session('farm_id'));

        if ($animal->father_id) {
            $siblings->where('father_id', $animal->father_id);
        } elseif ($animal->mother_id) {
            $siblings->where('mother_id', $animal->mother_id);
        }

        $siblings = $siblings->where('id', '!=', $animal->id)
            ->select('id', 'ear_number', 'sex', 'birth_date', 'current_weight', 'status')
            ->get();

        return response($siblings, 200, [], JSON_UNESCAPED_UNICODE);
    }

    /**
     * Build complete genealogy tree recursively
     */
    private function buildGenealogyTree(Animal $animal, int $depth = 0, int $maxDepth = 3): array
    {
        if ($depth >= $maxDepth) {
            return [];
        }

        $tree = [
            'id' => $animal->id,
            'ear_number' => $animal->ear_number,
            'sex' => $animal->sex,
            'birth_date' => $animal->birth_date,
            'current_weight' => $animal->current_weight,
            'status' => $animal->status,
        ];

        // Add parents
        if ($animal->father_id && $depth < $maxDepth - 1) {
            $tree['father'] = $this->buildGenealogyTree($animal->father, $depth + 1, $maxDepth);
        }

        if ($animal->mother_id && $depth < $maxDepth - 1) {
            $tree['mother'] = $this->buildGenealogyTree($animal->mother, $depth + 1, $maxDepth);
        }

        return $tree;
    }

    /**
     * Update genealogical relations
     */
    public function updateRelations(Request $request, Animal $animal): Response
    {
        $validated = $request->validate([
            'father_id' => 'nullable|integer|exists:animals,id',
            'mother_id' => 'nullable|integer|exists:animals,id',
        ]);

        $animal->update($validated);

        return response([
            'message' => 'Genealogical relations updated successfully',
            'animal' => $animal,
        ], 200, [], JSON_UNESCAPED_UNICODE);
    }
}
