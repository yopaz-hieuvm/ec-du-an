<?php

namespace App\Http\Resources;

use App\Http\Resources\Concerns\ResolvesLocalizedFields;
use App\Models\SellerOrder;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use Illuminate\Support\Str;

/**
 * @mixin SellerOrder
 */
class OrderTrackingResource extends JsonResource
{
    use ResolvesLocalizedFields;

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $statusHistories = $this->statusHistories->sortBy('happened_at');

        return [
            'id' => $this->id,
            'orderNumber' => $this->seller_order_number,
            'status' => $this->status,
            'statusLabel' => $this->resolveStatusLabel($statusHistories),
            'currency' => $this->currency,
            'displayCurrency' => $this->display_currency,
            'displayTotalAmount' => (string) $this->display_total_amount,
            'total' => (int) $this->total,
            'placedAt' => $this->created_at?->toIso8601String(),
            'estimatedDeliveryDate' => $this->meta['estimated_delivery_date'] ?? null,
            'shippingMethod' => $this->shipping_method,
            'trackingNumber' => $this->meta['tracking_number'] ?? null,
            'carrier' => $this->meta['carrier'] ?? null,
            'shippingAddress' => $this->shipping_address,
            'items' => $this->items,
            'statusHistories' => $statusHistories
                ->map(function ($history) {
                    $label = $this->localizedText($history->label, $history->label_km);
                    $description = $this->localizedText($history->description, $history->description_km);

                    return [
                        'id' => $history->id,
                        'status' => $history->status,
                        'label' => $label,
                        'description' => $description,
                        'happenedAt' => $history->happened_at?->toIso8601String(),
                    ];
                })
                ->values(),
        ];
    }

    /**
     * @param  \Illuminate\Support\Collection<int, \App\Models\SellerOrderStatusHistory>  $statusHistories
     */
    private function resolveStatusLabel($statusHistories): ?string
    {
        $latestMatching = $statusHistories->where('status', $this->status)->last();
        $latestHistory = $statusHistories->last();

        $english = $latestMatching?->label ?? $latestHistory?->label;
        $khmer = $latestMatching?->label_km ?? $latestHistory?->label_km;

        $fallback = Str::of($this->status ?? 'Pending')->replace(['_', '-'], ' ')->headline();

        if ($latestHistory?->status === 'delivered') {
            return $this->localizedText('Completed', 'បានបញ្ជូន', $fallback);
        }

        return $this->localizedText($english, $khmer, $fallback);
    }
}
