<?php

namespace App\Services\Home;

use App\Http\Resources\TestimonialResource;
use App\Models\Testimonial;

class HomepageTestimonialsService
{
    /**
     * Retrieve testimonials that match the active locale.
     *
     * @return array<int, array<string, mixed>>
     */
    public function testimonials(): array
    {
        $language = $this->mapLocaleToTestimonialLanguage(config('app.locale'));

        return TestimonialResource::collection(
            Testimonial::query()
                ->where('language', $language)
                ->orderBy('sort_order')
                ->get(),
        )
            ->resolve(request());
    }

    /**
     * Translate an app locale into the testimonial language enum.
     */
    private function mapLocaleToTestimonialLanguage(?string $locale): string
    {
        $normalized = strtolower((string) $locale);

        return match ($normalized) {
            'km', 'km-kh' => 'km-KH',
            'en', 'en-us', 'en_us' => 'en-US',
            default => 'en-US',
        };
    }
}
