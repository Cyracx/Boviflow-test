<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateHealthRecordRequest extends FormRequest
{
    public function authorize(): bool
    {
        $user = $this->user();
        if (!$user) return false;
        return $user->role !== 'guest';
    }

    public function rules(): array
    {
        return [
            'record_date' => ['required', 'date', 'before_or_equal:today'],
            'type' => ['required', 'in:vaccine,dewormer,vitamin,treatment'],
            'medication_name' => ['required', 'string', 'max:255'],
            'next_dose_date' => ['nullable', 'date', 'after_or_equal:record_date'],
            'cost' => ['required', 'numeric', 'min:0'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
