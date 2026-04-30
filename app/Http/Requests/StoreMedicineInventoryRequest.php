<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreMedicineInventoryRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array|string>
     */
    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'type' => ['required', 'string', 'in:vaccine,dewormer,antibiotic,vitamin,supplement,treatment,other'],
            'active_ingredient' => ['nullable', 'string', 'max:255'],
            'quantity' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'unit' => ['required', 'string', 'max:50'],
            'unit_price' => ['required', 'numeric', 'min:0', 'max:99999.99'],
            'supplier' => ['nullable', 'string', 'max:255'],
            'batch_number' => ['nullable', 'string', 'max:255'],
            'purchase_date' => ['nullable', 'date'],
            'expiration_date' => ['nullable', 'date', 'after_or_equal:purchase_date'],
            'status' => ['required', 'string', 'in:available,low_stock,expired,used'],
            'notes' => ['nullable', 'string'],
            'side_effects' => ['nullable', 'string'],
        ];
    }

    public function messages()
    {
        return [
            'name.required' => __('validation.required', ['attribute' => 'nombre']),
            'type.required' => __('validation.required', ['attribute' => 'tipo']),
            'quantity.required' => __('validation.required', ['attribute' => 'cantidad']),
            'unit.required' => __('validation.required', ['attribute' => 'unidad']),
            'unit_price.required' => __('validation.required', ['attribute' => 'precio']),
        ];
    }
}
