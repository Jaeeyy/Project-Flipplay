<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateMediaRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'sometimes|required|string|max:255',
            'type' => 'sometimes|required|string',
            'genre' => 'sometimes|required|string',
            'release_year' => 'sometimes|nullable|integer|min:1900|max:2026',
            'synopsis' => 'sometimes|nullable|string',
            'file' => 'sometimes|nullable|file|mimes:jpg,jpeg,png,webp|max:2048',
        ];
    }
}
