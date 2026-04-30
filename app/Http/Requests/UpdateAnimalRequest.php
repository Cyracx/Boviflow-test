<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAnimalRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() && $this->user()->role === 'admin';
    }

    public function rules(): array
    {
        return [
            'ear_number' => ['required', 'string', 'unique:animals,ear_number,' . $this->animal->id, 'max:50'],
            'sex' => ['required', 'in:M,F'],
            'birth_date' => ['required', 'date', 'before_or_equal:today'],
            'birth_weight' => ['required', 'numeric', 'min:1', 'max:999.99'],
            'weaning_weight' => ['nullable', 'numeric', 'min:1', 'max:999.99'],
            'one_year_weight' => ['nullable', 'numeric', 'min:1', 'max:999.99'],
            'current_weight' => ['nullable', 'numeric', 'min:1', 'max:999.99'],
            'current_weight_date' => ['nullable', 'date', 'before_or_equal:today'],
            'mating_date' => ['nullable', 'date', 'before_or_equal:today'],
            'insemination_date' => ['nullable', 'date', 'before_or_equal:today'],
            'calving_date' => ['nullable', 'date', 'after_or_equal:today'],
            'status' => ['required', 'in:active,sold,deceased'],
        ];
    }
}
