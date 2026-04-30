<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreFoodInventoryRequest extends FormRequest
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
            'type' => ['required', 'string', 'in:hay,grain,silage,supplement,formula,other'],
            'quantity_kg' => ['required', 'numeric', 'min:0', 'max:999999.99'],
            'unit_price' => ['required', 'numeric', 'min:0', 'max:99999.99'],
            'supplier' => ['nullable', 'string', 'max:255'],
            'purchase_date' => ['nullable', 'date'],
            'expiration_date' => ['nullable', 'date', 'after_or_equal:purchase_date'],
            'status' => ['required', 'string', 'in:available,low_stock,expired,used'],
            'notes' => ['nullable', 'string'],
        ];
    }

    public function messages()
    {
        return [
            'name.required' => __('validation.required', ['attribute' => 'nombre']),
            'type.required' => __('validation.required', ['attribute' => 'tipo']),
            'quantity_kg.required' => __('validation.required', ['attribute' => 'cantidad']),
            'unit_price.required' => __('validation.required', ['attribute' => 'precio']),
        ];
    }
}
