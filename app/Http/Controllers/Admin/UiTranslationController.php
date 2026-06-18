<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\UiTranslation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rule;

class UiTranslationController extends Controller
{
    /**
     * List UI translations with pagination.
     */
    public function index(Request $request): JsonResponse
    {
        $perPage = max(1, min(100, $request->integer('per_page', 20)));

        $translations = UiTranslation::query()
            ->orderBy('translation_key')
            ->paginate($perPage);

        return response()->json($translations);
    }

    /**
     * Store a new UI translation.
     */
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'translation_key' => ['required', 'string', 'max:255', 'unique:ui_translations,translation_key'],
            'en' => ['required', 'string'],
            'km' => ['nullable', 'string'],
        ]);

        $adminId = Auth::guard('admin_api')->id();

        $translation = UiTranslation::create([
            ...$data,
            'created_by' => $adminId,
            'updated_by' => $adminId,
        ]);

        return response()->json($translation, 201);
    }

    /**
     * Show a single UI translation.
     */
    public function show(UiTranslation $uiTranslation): JsonResponse
    {
        return response()->json($uiTranslation);
    }

    /**
     * Update an existing UI translation.
     */
    public function update(Request $request, UiTranslation $uiTranslation): JsonResponse
    {
        $data = $request->validate([
            'translation_key' => [
                'required',
                'string',
                'max:255',
                Rule::unique('ui_translations', 'translation_key')->ignore($uiTranslation->id),
            ],
            'en' => ['required', 'string'],
            'km' => ['nullable', 'string'],
        ]);

        $uiTranslation->fill($data);
        $uiTranslation->updated_by = Auth::guard('admin_api')->id();
        $uiTranslation->save();

        return response()->json($uiTranslation);
    }

    /**
     * Delete a UI translation.
     */
    public function destroy(UiTranslation $uiTranslation): JsonResponse
    {
        $uiTranslation->delete();

        return response()->json(null, 204);
    }
}
