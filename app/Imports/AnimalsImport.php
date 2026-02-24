<?php

namespace App\Imports;

use App\Models\Animal;
use Carbon\Carbon;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\File\UploadedFile;

class AnimalsImport
{
    protected $imported = 0;
    protected $failed = 0;
    protected $errors = [];

    /**
     * Import animals from CSV or Excel file
     * 
     * @param UploadedFile $file
     * @return array
     */
    public function import(UploadedFile $file): array
    {
        try {
            $extension = strtolower($file->getClientOriginalExtension());

            if ($extension === 'csv') {
                return $this->importFromCSV($file);
            } elseif (in_array($extension, ['xlsx', 'xls'])) {
                return $this->importFromExcel($file);
            } else {
                throw new \Exception('Formato de archivo no soportado. Use CSV o Excel.');
            }
        } catch (\Exception $e) {
            Log::error('Import error: ' . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Import from CSV file
     */
    protected function importFromCSV(UploadedFile $file): array
    {
        $handle = fopen($file->getRealPath(), 'r');
        $header = null;
        $rowNumber = 0;

        while (($row = fgetcsv($handle, 0, ',')) !== false) {
            $rowNumber++;

            // Skip BOM if present
            if ($rowNumber === 1 && isset($row[0]) && str_starts_with($row[0], "\xEF\xBB\xBF")) {
                $row[0] = substr($row[0], 3);
            }

            // First row is header
            if ($header === null) {
                $header = $row;
                continue;
            }

            $this->processRow($row, $header, $rowNumber);
        }

        fclose($handle);

        return $this->getResult();
    }

    /**
     * Import from Excel file (XLSX)
     */
    protected function importFromExcel(UploadedFile $file): array
    {
        try {
            // Try using built-in PHP if available, otherwise use basic CSV-like parsing
            if (extension_loaded('zip')) {
                return $this->importExcelWithZip($file);
            } else {
                // Fallback: treat as CSV
                return $this->importFromCSV($file);
            }
        } catch (\Exception $e) {
            Log::warning('Excel parsing failed, trying CSV fallback: ' . $e->getMessage());
            return $this->importFromCSV($file);
        }
    }

    /**
     * Parse XLSX file (Office Open XML format)
     */
    protected function importExcelWithZip(UploadedFile $file): array
    {
        $zip = new \ZipArchive();
        $zip->open($file->getRealPath());

        // Read the main sheet XML
        $xml = simplexml_load_string(
            $zip->getFromName('xl/worksheets/sheet1.xml')
        );

        $header = null;
        $rowNumber = 0;

        foreach ($xml->sheetData->row as $row) {
            $rowNumber++;
            $cellData = [];

            foreach ($row->c as $cell) {
                $cellData[] = $this->getCellValue($cell, $xml);
            }

            if ($header === null) {
                $header = $cellData;
                continue;
            }

            $this->processRow($cellData, $header, $rowNumber);
        }

        $zip->close();

        return $this->getResult();
    }

    /**
     * Get cell value from Excel XML
     */
    protected function getCellValue($cell, $xml): string
    {
        $value = (string) $cell->v;

        // Check if it's a shared string reference
        if ((string) $cell['t'] === 's') {
            $stringIndex = (int) $value;
            $sharedStrings = simplexml_load_string(
                file_get_contents(
                    'zip://' . $this->zipPath . '#xl/sharedStrings.xml'
                )
            );
            $value = (string) $sharedStrings->si[$stringIndex]->t;
        }

        return trim($value);
    }

    /**
     * Process a single row of data
     */
    protected function processRow(array $row, array $header, int $rowNumber): void
    {
        try {
            // Map headers to data
            $data = array_combine($header, $row);

            // Trim all values
            $data = array_map('trim', $data);

            // Skip empty rows
            if (empty(array_filter($data, fn($val) => $val !== ''))) {
                return;
            }

            // Validate and prepare data
            $animalData = $this->prepareAnimalData($data);

            // Check if animal already exists by ear_number
            if (isset($animalData['ear_number'])) {
                $existing = Animal::where('ear_number', $animalData['ear_number'])->first();
                if ($existing) {
                    // Update existing animal
                    $existing->update($animalData);
                } else {
                    // Create new animal
                    Animal::create($animalData);
                }
            }

            $this->imported++;
        } catch (\Exception $e) {
            $this->failed++;
            $this->errors[] = "Row {$rowNumber}: " . $e->getMessage();
            Log::warning("Import error on row {$rowNumber}: " . $e->getMessage());
        }
    }

    /**
     * Prepare and validate animal data
     */
    protected function prepareAnimalData(array $data): array
    {
        $prepared = [];

        // Map possible column headers
        $fieldMapping = [
            'Ear Number' => 'ear_number',
            'ear_number' => 'ear_number',
            'Número de Oreja' => 'ear_number',
            'número de oreja' => 'ear_number',

            'Sex' => 'sex',
            'sex' => 'sex',
            'Sexo' => 'sex',
            'sexo' => 'sex',

            'Birth Date' => 'birth_date',
            'birth_date' => 'birth_date',
            'Fecha de Nacimiento' => 'birth_date',
            'fecha de nacimiento' => 'birth_date',

            'Birth Weight' => 'birth_weight',
            'birth_weight' => 'birth_weight',
            'Peso al Nacimiento' => 'birth_weight',
            'peso al nacimiento' => 'birth_weight',

            'Weaning Weight' => 'weaning_weight',
            'weaning_weight' => 'weaning_weight',
            'Peso al Destete' => 'weaning_weight',
            'peso al destete' => 'weaning_weight',

            'One Year Weight' => 'one_year_weight',
            'one_year_weight' => 'one_year_weight',
            'Peso a los Doce Meses' => 'one_year_weight',
            'peso a los doce meses' => 'one_year_weight',

            'Current Weight' => 'current_weight',
            'current_weight' => 'current_weight',
            'Peso Actual' => 'current_weight',
            'peso actual' => 'current_weight',

            'Current Weight Date' => 'current_weight_date',
            'current_weight_date' => 'current_weight_date',
            'Fecha del Peso Actual' => 'current_weight_date',
            'fecha del peso actual' => 'current_weight_date',

            'Status' => 'status',
            'status' => 'status',
            'Estado' => 'status',
            'estado' => 'status',

            'Mating Date' => 'mating_date',
            'mating_date' => 'mating_date',
            'Fecha de Apareamiento' => 'mating_date',
            'fecha de apareamiento' => 'mating_date',

            'Insemination Date' => 'insemination_date',
            'insemination_date' => 'insemination_date',
            'Fecha de Inseminación' => 'insemination_date',
            'fecha de inseminación' => 'insemination_date',

            'Calving Date' => 'calving_date',
            'calving_date' => 'calving_date',
            'Fecha de Parto' => 'calving_date',
            'fecha de parto' => 'calving_date',
        ];

        // Map fields
        foreach ($data as $header => $value) {
            if (empty($value)) {
                continue;
            }

            // Try case-insensitive matching
            $mappedField = $fieldMapping[$header] ?? $fieldMapping[strtolower($header)] ?? null;
            
            // If still not found, try partial matching for common headers
            if (!$mappedField) {
                $lowerHeader = strtolower($header);
                foreach ($fieldMapping as $key => $field) {
                    if (strtolower($key) === $lowerHeader) {
                        $mappedField = $field;
                        break;
                    }
                }
            }

            if ($mappedField) {
                if (in_array($mappedField, ['sex', 'status'])) {
                    $prepared[$mappedField] = strtolower($value);
                } elseif (str_contains($mappedField, '_date')) {
                    // Parse dates
                    $prepared[$mappedField] = $this->parseDate($value);
                } elseif (str_contains($mappedField, '_weight')) {
                    // Parse numbers
                    $prepared[$mappedField] = (float) str_replace(',', '.', $value);
                } else {
                    $prepared[$mappedField] = $value;
                }
            }
        }

        // Validate ear_number
        if (empty($prepared['ear_number'] ?? null)) {
            throw new \Exception('Ear number is required (Número de Oreja es requerido)');
        }

        // Ensure valid sex value
        if (isset($prepared['sex']) && !in_array($prepared['sex'], ['m', 'f', 'male', 'female', 'h', 'hembra'])) {
            $sexMap = ['male' => 'm', 'h' => 'm', 'hembra' => 'f', 'female' => 'f', 'mácho' => 'm'];
            $prepared['sex'] = $sexMap[$prepared['sex']] ?? substr($prepared['sex'], 0, 1);
        }

        // Ensure valid status value
        if (isset($prepared['status']) && !in_array($prepared['status'], ['active', 'sold', 'deceased', 'active', 'vendido', 'fallecido'])) {
            $statusMap = ['sold' => 'sold', 'vendido' => 'sold', 'deceased' => 'deceased', 'fallecido' => 'deceased'];
            $prepared['status'] = $statusMap[$prepared['status']] ?? 'active';
        }

        return $prepared;
    }

    /**
     * Parse date from various formats
     */
    protected function parseDate(string $date): ?Carbon
    {
        if (empty($date)) {
            return null;
        }

        try {
            // Try common date formats
            $formats = [
                'd/m/Y',
                'd-m-Y',
                'Y-m-d',
                'd.m.Y',
                'd/m/Y H:i',
            ];

            foreach ($formats as $format) {
                $parsed = Carbon::createFromFormat($format, $date);
                if ($parsed) {
                    return $parsed;
                }
            }

            // Fallback to intelligent parsing
            return Carbon::parse($date);
        } catch (\Exception $e) {
            throw new \Exception("Invalid date format: '{$date}'");
        }
    }

    /**
     * Get import result
     */
    public function getResult(): array
    {
        return [
            'success' => $this->failed === 0,
            'imported' => $this->imported,
            'failed' => $this->failed,
            'errors' => $this->errors,
            'message' => $this->failed === 0
                ? "Successfully imported {$this->imported} animals."
                : "Imported {$this->imported} animals with {$this->failed} errors.",
        ];
    }
}
