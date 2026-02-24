<?php

namespace App\Exports;

use App\Models\Animal;

class AnimalsExport 
{
    public function export()
    {
        try {
            $animals = Animal::with(['healthRecords', 'feedRecords'])->get();
            
            $rows = [];
            
            // Add animal data
            foreach ($animals as $animal) {
                try {
                    $totalHealthCost = (float) ($animal->healthRecords->sum('cost') ?? 0);
                    $totalFeedCost = (float) ($animal->feedRecords->sum('cost') ?? 0);

                    $rows[] = [
                        (string) ($animal->ear_number ?? ''),
                        strtoupper((string) ($animal->sex ?? '')),
                        $animal->birth_date ? $animal->birth_date->format('d/m/Y') : '',
                        (float) ($animal->birth_weight ?? 0),
                        (float) ($animal->weaning_weight ?? 0),
                        (float) ($animal->one_year_weight ?? 0),
                        (float) ($animal->current_weight ?? 0),
                        $animal->current_weight_date ? $animal->current_weight_date->format('d/m/Y') : '',
                        ucfirst((string) ($animal->status ?? '')),
                        $animal->mating_date ? $animal->mating_date->format('d/m/Y') : '',
                        $animal->insemination_date ? $animal->insemination_date->format('d/m/Y') : '',
                        $animal->calving_date ? $animal->calving_date->format('d/m/Y') : '',
                        (int) ($animal->healthRecords->count() ?? 0),
                        $totalHealthCost,
                        (int) ($animal->feedRecords->count() ?? 0),
                        $totalFeedCost,
                        $totalHealthCost + $totalFeedCost,
                        $animal->created_at ? $animal->created_at->format('d/m/Y H:i') : '',
                    ];
                } catch (\Exception $e) {
                    \Illuminate\Support\Facades\Log::error('Error exporting animal ' . ($animal->id ?? 'unknown') . ': ' . $e->getMessage());
                }
            }
            
            return $rows;
        } catch (\Exception $e) {
            \Illuminate\Support\Facades\Log::error('Error in AnimalsExport: ' . $e->getMessage());
            throw $e;
        }
    }
}
