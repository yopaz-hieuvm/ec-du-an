<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class NotificationResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $template = $this->template;

        return [
            'id' => $this->id,
            'title' => $this->resolveLocalizedText(
                $this->title,
                $template?->title_en ?? null,
                $template?->title_km ?? null
            ),
            'content' => $this->resolveLocalizedText(
                $this->content,
                $template?->content_en ?? null,
                $template?->content_km ?? null
            ),
            'type' => $this->type,
            'template_code' => $template?->code,
            'link' => $this->link,
            'is_read' => (bool) $this->is_read,
            'created_at' => $this->created_at,
            'time' => optional($this->created_at)?->diffForHumans(),
        ];
    }

    protected function resolveLocalizedText(?string $value, ?string $english, ?string $khmer): string
    {
        if (app()->getLocale() === 'km-KH') {
            return $value
                ?? $khmer
                ?? $english
                ?? '';
        }

        return $value
            ?? $english
            ?? $khmer
            ?? '';
    }
}
