<?php

namespace App\Http\Requests;

use App\Models\Species;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->role === 'admin';
    }

    public function rules(): array
    {
        $species = null;

        // Obtener la especie - puede ser proporcionada en la solicitud o del animal actual
        if ($this->filled('species_id')) {
            $species = Species::find($this->input('species_id'));
        } elseif ($this->animal && $this->animal->species) {
            $species = $this->animal->species;
        }

        $rules = [
            'species_id' => ['sometimes', 'exists:species,id', 'numeric'],
            'ear_number' => ['required', 'string', 'unique:animals,ear_number,' . $this->animal->id, 'max:50'],
            'breed' => ['nullable', 'string', 'max:100'],
            'sex' => ['required', 'in:M,F'],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'entry_date' => ['nullable', 'date', 'before_or_equal:today'],
            'current_weight_date' => ['nullable', 'date', 'before_or_equal:today'],
            'mating_date' => ['nullable', 'date', 'before_or_equal:today'],
            'insemination_date' => ['nullable', 'date', 'before_or_equal:today'],
            'calving_date' => ['nullable', 'date'],
            'status' => ['required', 'in:active,sold,deceased'],
            'purpose' => ['nullable', 'string', 'max:100'],
            'reason_for_removal' => ['nullable', 'string', 'max:255'],
        ];

        // Validaciones dinámicas basadas en la especie
        if ($species && $species->parameters) {
            $params = $species->parameters;

            // Birth weight - dinámico por especie
            $rules['birth_weight'] = [
                'required',
                'numeric',
                "min:{$params->birth_weight_min}",
                "max:{$params->birth_weight_max}",
            ];

            // Weaning weight - solo si la especie lo soporta
            if ($params->weaning_weight_min && $params->weaning_weight_max) {
                $rules['weaning_weight'] = [
                    'nullable',
                    'numeric',
                    "min:{$params->weaning_weight_min}",
                    "max:{$params->weaning_weight_max}",
                ];

                $rules['weaning_age_days'] = [
                    'nullable',
                    'numeric',
                    "min:{$params->weaning_age_min}",
                    "max:{$params->weaning_age_max}",
                ];
            } else {
                $rules['weaning_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:999.99'];
                $rules['weaning_age_days'] = ['nullable', 'numeric', 'min:0', 'max:999'];
            }

            // One year weight - solo si la especie lo soporta
            if ($params->one_year_weight_min && $params->one_year_weight_max) {
                $rules['one_year_weight'] = [
                    'nullable',
                    'numeric',
                    "min:{$params->one_year_weight_min}",
                    "max:{$params->one_year_weight_max}",
                ];
            } else {
                $rules['one_year_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:999.99'];
            }

            // Current weight - genérico pero con validación
            $rules['current_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:9999.99'];
        } else {
            // Fallback si no hay especie (retrocompatibilidad)
            $rules['birth_weight'] = ['required', 'numeric', 'min:0.1', 'max:999.99'];
            $rules['weaning_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:999.99'];
            $rules['weaning_age_days'] = ['nullable', 'numeric', 'min:0', 'max:999'];
            $rules['one_year_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:999.99'];
            $rules['current_weight'] = ['nullable', 'numeric', 'min:0.1', 'max:999.99'];
        }

        return $rules;
    }

    /**
     * Mensajes de validación personalizados
     */
    public function messages(): array
    {
        $species = null;
        if ($this->filled('species_id')) {
            $species = Species::find($this->input('species_id'));
        } elseif ($this->animal && $this->animal->species) {
            $species = $this->animal->species;
        }

        $messages = [
            'species_id.exists' => 'La especie seleccionada no existe.',
            'ear_number.required' => 'El arete es requerido.',
            'ear_number.unique' => 'Ya existe un animal con este arete.',
            'sex.required' => 'El sexo es requerido.',
            'sex.in' => 'El sexo debe ser M (Macho) o F (Hembra).',
            'birth_date.required' => 'La fecha de nacimiento es requerida.',
            'birth_date.before_or_equal' => 'La fecha de nacimiento no puede ser futura.',
            'status.required' => 'El estado es requerido.',
        ];

        if ($species && $species->parameters) {
            $params = $species->parameters;
            $speciesName = $species->display_name;

            $messages["birth_weight.min"] = "El peso al nacer debe ser mínimo {$params->birth_weight_min} kg para {$speciesName}.";
            $messages["birth_weight.max"] = "El peso al nacer debe ser máximo {$params->birth_weight_max} kg para {$speciesName}.";

            if ($params->weaning_weight_min) {
                $messages["weaning_weight.min"] = "El peso al destete debe ser mínimo {$params->weaning_weight_min} kg para {$speciesName}.";
                $messages["weaning_weight.max"] = "El peso al destete debe ser máximo {$params->weaning_weight_max} kg para {$speciesName}.";
                $messages["weaning_age_days.min"] = "La edad de destete debe ser mínimo {$params->weaning_age_min} días para {$speciesName}.";
                $messages["weaning_age_days.max"] = "La edad de destete debe ser máximo {$params->weaning_age_max} días para {$speciesName}.";
            }

            if ($params->one_year_weight_min) {
                $messages["one_year_weight.min"] = "El peso al año debe ser mínimo {$params->one_year_weight_min} kg para {$speciesName}.";
                $messages["one_year_weight.max"] = "El peso al año debe ser máximo {$params->one_year_weight_max} kg para {$speciesName}.";
            }
        }

        return $messages;
    }

    /**
     * Preparar los datos para almacenamiento
     */
    public function validated($key = null, $default = null)
    {
        $validated = parent::validated($key, $default);

        // Si se solicita una clave específica, retornar directamente
        if ($key !== null) {
            return $validated;
        }

        // Asegurar que species_id sea un integer si se proporciona
        if (isset($validated['species_id'])) {
            $validated['species_id'] = (int) $validated['species_id'];
        }

        return $validated;
    }
}
