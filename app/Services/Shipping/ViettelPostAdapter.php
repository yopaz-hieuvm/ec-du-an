<?php

namespace App\Services\Shipping;
use App\Models\ProductVariant;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Validation\ValidationException;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Log;
use App\Support\MoneyFormatter;
use App\Constants\ConstantSystem;
use App\Models\Shipment;
use App\Constants\OrderStatus;
use App\Models\Checkout;
use App\Models\SellerOrderStatusHistory;
use Carbon\Carbon;
use Illuminate\Http\Exceptions\HttpResponseException;
use App\Models\SellerOrder;
use App\Constants\CheckoutStatus;
use App\Constants\CheckoutPaymentStatus;

class ViettelPostAdapter implements ShippingProviderInterface
{
    public function calcFee(array $payload): array
    {
        $items = $payload['items'] ?? [];
        $mainServices = collect();

        $totalPrice = 0.00;
        $allVariantIds = array_column($items, 'variant_id');

        $inventories = DB::table('inventories')
            ->whereIn('product_variant_id', $allVariantIds)
            ->get();

        $warehouseIds = collect($inventories)
            ->pluck('warehouse_id')
            ->unique()
            ->values()
            ->toArray();

        foreach ($warehouseIds as $warehouseId) {
            $inventorieWarehouses = collect($inventories)
                ->where('warehouse_id', $warehouseId)
                ->values();

            $variantIdWarehouses = $inventorieWarehouses
                ->pluck('product_variant_id')
                ->toArray();

            $variants = $this->loadVariants($variantIdWarehouses);

            $response = $this->getPriceService($payload, $items, $variants, $warehouseId);
            $totalPrice += (int) $response['response']['totalPrice'] * 100; //convert fee to cent
            $mainServices->push($response['main_services']);
        }


        return ['fee' => $totalPrice, 'main_services' => $mainServices->toArray()];
    }

    public function getPriceService(array $payload, $items, $variants, $warehouseId): array
    {

        Log::info('getPriceService', [
            'payload' => $payload,
            'items' => $items,
            'variants' => $variants
        ]);

        $totalPrice = 0;
        $items = $payload['items'] ?? [];
        $variantIds = $variants
            ->pluck('id')
            ->toArray();

        $variantItems = collect($items)
            ->whereIn('variant_id', $variantIds)
            ->values()
            ->toArray();

        foreach ($variantItems as $variantItem) {
            $variantId = (int) $variantItem['variant_id'];
            $quantity = (int) $variantItem['quantity'];
            $variant = $variants->get($variantId);

            $inventorie = DB::table('inventories')
                ->where('product_variant_id', $variantId)
                ->where('stock', '>=', $quantity)
                ->first();

            if (!$inventorie) {
                throw ValidationException::withMessages([
                    'product_variant_id' => sprintf('Product %s not enough stock.', $variantId),
                ]);
            }

            $totalPrice += $variant->price * $quantity;
        }


        $warehouse = DB::table('warehouses')
            ->where('id', $warehouseId)
            ->first();

        if (!$warehouse) {
            throw ValidationException::withMessages([
                'warehouse_id' => sprintf('Warehouse is not found.', $warehouseId),
            ]);
        }

        $address = $payload['address'] ?? [];
        $locale = 'en';
        $bodyGetService = $this->buildBodyServicePrice($variants, $warehouse, $address, $totalPrice);

        //call api get service shipping
        Log::info('Call api get service shipping', ['body_get_service' => $bodyGetService]);

        $responseService = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => $locale,
            'Content-Type' => 'application/json',
        ])
            ->timeout(10)
            ->retry(3, 1000)
            ->post(env('VIETTEL_POST_DOMAIN') . '/tms-partner/api/v1/pricing/get-service', $bodyGetService);

        $responseServiceJson = $responseService->json();
        if (!$responseService->successful()) {
            throw new \RuntimeException($responseServiceJson['message']);
        }

        $bodyGetPrice = $this->buildBodyServicePrice($variants, $warehouse, $address, $totalPrice);

        $mainServiceCode = $responseServiceJson[0]['mainPrice']['code'];
        $mainServiceName = $responseServiceJson[0]['mainPrice']['name'];
        $ntnExtraPrice = collect($responseServiceJson[0]['extraPrices'])->firstWhere('code', ConstantSystem::EXTRA_PRICE_NTN);
        $priceExtra = 0;
        if ($ntnExtraPrice) {
            $priceExtra = $ntnExtraPrice['priceAfterDiscount'];
            Log::info('ntnExtraPrice NTN', ['priceExtra' => $priceExtra]);
        }
        $bodyGetPrice['mainService'] = $mainServiceCode;
        $bodyGetPrice['specialService'] = [];
        $bodyGetPrice['extraService'] = [];

        //call api get price shipping
        Log::info('Call api get price shipping', ['body_get_price' => $bodyGetPrice]);

        $responsePrice = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => $locale,
            'Content-Type' => 'application/json',
        ])
            ->timeout(10)
            ->retry(3, 1000)
            ->post(env('VIETTEL_POST_DOMAIN') . '/tms-partner/api/v1/pricing/get-all', $bodyGetPrice);

        $responseJson = $responsePrice->json();
        if (!$responsePrice->successful()) {
            throw new \RuntimeException($responseJson['message']);
        }

        $shippingFee = $responseJson['totalPrice'] + $priceExtra;

        Log::info('Call api get price shipping', ['body_get_price' => $bodyGetPrice]);
        return [
            'response' => $responseJson,
            'main_services' => [
                'main_service_code' => $mainServiceCode,
                'main_service_name' => $mainServiceName,
                'variant_items' => $variantItems,
                'warehouse_order' => $warehouseId,
                'seller_id' => $warehouse->seller_id,
                'shipping_fee' => (int) $shippingFee * 100,
                'total_price' => $totalPrice
            ]
        ];
    }

    public function createOrder(array $payload): array
    {
        $locale = 'en';
        $address = $payload['address'] ?? [];
        $orderShipment = $payload['service_code'] ?? [];
        $itemIdSuccess = collect();

        foreach ($orderShipment as $orderItem) {
            $warehouseOrder = $orderItem['warehouse_order'];
            $variantItems = $orderItem['variant_items'] ?? [];

            $variantIds = collect($variantItems)
                ->pluck('variant_id')
                ->toArray();

            $variants = $this->loadVariants($variantIds);

            $itemParcel = [];

            foreach ($variantItems as $variantItem) {
                $variantId = (int) $variantItem['variant_id'];
                $quantity = (int) $variantItem['quantity'];
                $variant = $variants->get($variantId);

                $inventorie = DB::table('inventories')
                    ->lockForUpdate()
                    ->where('product_variant_id', $variantId)
                    ->where('stock', '>=', $quantity)
                    ->first();

                if (!$inventorie) {
                    throw ValidationException::withMessages([
                        'product_variant_id' => sprintf('Product %s not enough stock.', $variantId),
                    ]);
                }
                $totalPrice = $variant->price * $quantity;
                array_push($itemParcel, [
                    "name" => $variant->name,
                    "type" => "GOODS",
                    "value" => $totalPrice,
                    "weight" => $variant->weight ?? 0,
                    "length" => $variant->length ?? 0,
                    "width" => $variant->width ?? 0,
                    "height" => $variant->height ?? 0,
                    "quantity" => $quantity
                ]);
            }

            try {
                $warehouse = DB::table('warehouses')
                    ->where('id', $warehouseOrder)
                    ->first();

                if (!$warehouse) {
                    Log::error(sprintf('Warehouse %s is not found.', $warehouseOrder));
                    throw ValidationException::withMessages([
                        'warehouse' => sprintf('Warehouse %s is not found.', $warehouseOrder),
                    ]);
                }

                $seller = DB::table('sellers')
                    ->where('id', $warehouse->seller_id)
                    ->first();

                if (!$seller) {
                    Log::error(sprintf('Seller %s is not found.', $warehouse->seller_id));
                    throw ValidationException::withMessages([
                        'seller' => sprintf('Seller %s is not found.', $warehouse->seller_id),
                    ]);
                }

                $bodyCreateOrder = $this->buildBodyCreateOrder($warehouse, $address, $seller, $itemParcel, $variants, $warehouseOrder, $payload);
                //call api create order
                Log::info('Call api create order', ['body_create_order' => $bodyCreateOrder]);
                $response = Http::withHeaders([
                    'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
                    'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
                    'account' => env('VIETTEL_POST_ACCOUNT'),
                    'Accept-Language' => $locale,
                    'Content-Type' => 'application/json',
                ])
                    ->timeout(10)
                    ->retry(3, 1000)
                    ->post(env('VIETTEL_POST_DOMAIN') . '/tms-partner/api/v1/order', $bodyCreateOrder);

                $responseJson = $response->json();
                //TODO check fail create shipping per item
                if ($response->successful()) {
                    $itemIdSuccess->push([
                        'trace_code' => ConstantSystem::PREFIX_TRACKING_VTP . $responseJson["id"],
                        'order_shipment' => $orderItem
                    ]);
                }
            } catch (\Exception $e) {
                Log::error('create order error, rollback order', ['exception' => $e]);

                if ($itemIdSuccess->isNotEmpty()) {
                    foreach ($itemIdSuccess as $item) {
                        $traceCode = $item['trace_code'];
                        try {
                            $this->cancelOrderPartner($traceCode);
                            Log::error(sprintf('cancel order partner success trace_code: %s', $traceCode), ['exception' => $e]);
                        } catch (\Exception $e) {
                            //TODO retry cancel order
                            Log::error(sprintf('cancel order partner error trace_code: %s', $traceCode), ['exception' => $e]);
                        }
                    }
                }

                throw new HttpResponseException(
                    response()->json([
                        'message' => 'Create order partner viettelpost error',
                    ], 500)
                );
            }
        }

        return ['trace_codes' => $itemIdSuccess];
    }

    public function cancelOrder(string $orderCode): bool
    {
        DB::transaction(function () use ($orderCode) {
            $orderCode = str_replace(ConstantSystem::PREFIX_TRACKING_VTP, '', $orderCode);

            $shipment = Shipment::where('tracking_code', ConstantSystem::PREFIX_TRACKING_VTP . $orderCode)
                ->lockForUpdate()
                ->first();
            if (!$shipment) {
                if (
                    $shipment->status == OrderStatus::PENDING->value
                    || $shipment->status == OrderStatus::PACKAGING->value
                    || $shipment->status == OrderStatus::PAYMENT_CONFIRMED->value
                    || $shipment->status == OrderStatus::ORDERED->value
                ) {
                    throw new HttpResponseException(
                        response()->json([
                            'message' => 'Orders cannot be canceled; you may refuse to accept the delivery when the shipper arrives.',
                        ], 422)
                    );
                }
            }
            $this->updateStatusOrder(["order_code" => $orderCode, "status_code" => 'cancellation_requested', "updated_at" => now()]);
            $this->cancelOrderPartner($orderCode);
        });
        return true;
    }

    public function updateStatusOrder(array $payload): array
    {
        Log::info('start updateStatusOrder vtp', $payload);
        DB::transaction(function () use ($payload) {
            $happenedAt = Carbon::parse($payload['updated_at']);
            $orderCode = $payload['order_code'];
            $statusCode = $payload['status_code'];
            $orderStatus = $this->getOrderStatus($statusCode);

            $shipment = Shipment::where('tracking_code', ConstantSystem::PREFIX_TRACKING_VTP . $orderCode)
                ->lockForUpdate()
                ->firstOrFail();

            Log::info(sprintf('update shipment %s', $shipment->id));
            $shipment->update([
                'status' => $orderStatus->value,
                'updated_at' => now(),
                'raw_response' => $payload
            ]);

            $sellerOrder = SellerOrder::where([
                'id' => $shipment->seller_order_id
            ])
                ->lockForUpdate()
                ->firstOrFail();

            $sellerOrder->update([
                'status' => $orderStatus->value,
                'updated_at' => now(),
            ]);

            $this->updateCheckoutStatus($sellerOrder, $orderStatus, $orderCode);

            $sellerOrderStatus = SellerOrderStatusHistory::where([
                'status' => $orderStatus->value,
                'seller_order_id' => $shipment->seller_order_id,
            ])
                ->lockForUpdate()
                ->first();

            if (!$sellerOrderStatus) {
                $createData = [
                    'seller_order_id' => $shipment->seller_order_id,
                    'status' => $orderStatus->value,
                    'meta' => $payload,
                    'label' => $orderStatus->meta()['labelEn'],
                    'label_km' => $orderStatus->meta()['labelKh'],
                    'description' => $orderStatus->meta()['description'],
                    'happened_at' => $happenedAt,
                    'updated_at' => now(),
                ];
                Log::info(sprintf('create status with order code: %s', $orderCode), $createData);
                SellerOrderStatusHistory::create($createData);
            } else {
                $updateData = [
                    'status' => $orderStatus->value,
                    'meta' => $payload,
                    'happened_at' => $happenedAt,
                    'updated_at' => now(),
                ];

                $currentMeta = $sellerOrderStatus->meta ?? [];
                $currentMeta[] = $payload;

                Log::info(sprintf('upadte status with order code: %s', $orderCode), $updateData);
                $sellerOrderStatus->update([
                    'status' => $orderStatus->value,
                    'meta' => $currentMeta,
                    'happened_at' => $happenedAt,
                    'updated_at' => now(),
                ]);
            }
        });

        return $payload;
    }

    public function tracking(string $orderCode): array
    {
        // TODO: call ViettelPost tracking API for $orderCode

        return [
            'order_code' => $orderCode,
            'status' => 'pending_pickup',
            'history' => [
                ['status' => 'created', 'timestamp' => now()->subDay()->toDateTimeString()],
                ['status' => 'pending_pickup', 'timestamp' => now()->toDateTimeString()],
            ],
        ];
    }

    public function cancelOrderPartner(string $orderCode): void
    {
        $orderCode = str_replace(ConstantSystem::PREFIX_TRACKING_VTP, '', $orderCode);

        $response = Http::withHeaders([
            'X-Api-Token' => env('VIETTEL_POST_TOKEN'),
            'X-Client-Source' => env('VIETTEL_POST_SOURCE'),
            'account' => env('VIETTEL_POST_ACCOUNT'),
            'Accept-Language' => 'en',
            'Content-Type' => 'application/json',
        ])
            ->timeout(10)
            ->retry(3, 1000)
            ->delete(env('VIETTEL_POST_DOMAIN') . '/tms-partner/api/v1/order/cancel', ["order_code" => $orderCode]);

        if (!$response->successful()) {
            throw new HttpResponseException(
                response()->json([
                    'message' => 'Cancel order fail',
                ], 422)
            );
        }
    }

    public function getPrintLink(string $orderCode): string
    {
        // TODO: call ViettelPost print API for $orderCode

        return sprintf('https://viettelpost.vn/orders/%s/print', $orderCode);
    }

    private function loadVariants(array $items): Collection
    {

        return ProductVariant::query()
            ->with('product')
            ->whereIn('id', $items)
            ->get()
            ->keyBy('id');
    }

    private function buildBodyCreateOrder($warehouse, $address, $seller, $itemParcel, $variants, $warehouseOrder, $payload): array
    {
        $warehouseLocation = json_decode($warehouse->location);

        $warehouseProvinceCode = $warehouseLocation->province_code;
        $warehouseDistrictCode = $warehouseLocation->district_code;
        $warehouseCommunesCode = $warehouseLocation->commune_code;
        $warehouseProvinceId = $warehouseLocation->province_id;
        $warehouseDistrictId = $warehouseLocation->district_id;
        $warehouseCommunesId = $warehouseLocation->commune_id;
        $warehouseProvinceName = $warehouseLocation->province_name;
        $warehouseDistrictName = $warehouseLocation->district_name;
        $warehouseCommunesName = $warehouseLocation->commune_name;

        $provinceCode = $address['province_code'];
        $districtCode = $address['district_code'];
        $communesCode = $address['commune_code'];
        $provinceId = $address['province_id'];
        $districtId = $address['district_id'];
        $communesId = $address['commune_id'];
        $provinceName = $address['province'];
        $districtName = $address['district'];
        $communesName = $address['commune'];
        $addressLine = $address['address_line'];

        $customer = $payload['customer'] ?? [];
        $shippingFee = $payload['shipping_fee'] ?? [];
        $serviceCodes = $payload['service_code'] ?? [];
        $serviceCode = collect($serviceCodes)->firstWhere('warehouse_order', $warehouseOrder);

        $totalWeight = $variants->sum('weight');
        $totalWidth = $variants->sum('width');
        $totalHeight = $variants->sum('height');
        $totalLength = $variants->sum('length');
        $postOffice = $address['post_office'] ?? null;

        return [
            "receiveType" => "AT_HOME",
            "shipper" => [
                "name" => $warehouse->name,
                "phone" => $seller->phone,
                "type" => "PARTNER_WAREHOUSE",
                "address" => [
                    "components" => [
                        ["name" => $warehouse->address, "type" => 'OTHER', "level" => 999],
                        ["id" => $warehouseCommunesId, "code" => $warehouseCommunesCode, "name" => $warehouseCommunesName, "type" => "COMMUNE", "level" => 3],
                        ["id" => $warehouseDistrictId, "code" => $warehouseDistrictCode, "name" => $warehouseDistrictName, "type" => "DISTRICT", "level" => 2],
                        ["id" => $warehouseProvinceId, "code" => $warehouseProvinceCode, "name" => $warehouseProvinceName, "type" => "PROVINCE", "level" => 1],
                        ["type" => "NATIONAL", "name" => "Cambodia", "code" => "KH", "level" => 0]
                    ]
                ]
            ],
            "consignee" => [
                "name" => $customer['name'],
                "phone" => $customer['phone'],
                "address" => [
                    "components" => [
                        ["name" => $addressLine, "type" => 'OTHER', "level" => 999],
                        ["id" => $provinceId, "code" => $provinceCode, "type" => "PROVINCE", "name" => $provinceName, "level" => 1],
                        ["id" => $districtId, "code" => $districtCode, "type" => "DISTRICT", "name" => $districtName, "level" => 2],
                        ["id" => $communesId, "code" => $communesCode, "type" => "COMMUNE", "name" => $communesName, "level" => 3],
                        ["type" => "NATIONAL", "name" => "Cambodia", "code" => "KH", "level" => 0]
                    ],
                ],
            ],
            "parcel" => [
                "weight" => $totalWeight ?? 0,
                "weightUnit" => "GRAM",
                "length" => $totalLength ?? 0,
                "width" => $totalWidth ?? 0,
                "height" => $totalHeight ?? 0,
                "measurementUnit" => "CENTIMET",
                "type" => "GOODS",
                "items" => $itemParcel
            ],
            "payerType" => "CONSIGNEE",
            "service" => $serviceCode['main_service_code'],
            "detailedFees" => [
                "serviceFee" => [
                    [
                        "service" => $serviceCode['main_service_code'],
                        "name" => $serviceCode['main_service_name'],
                        "type" => "VAS",
                        "fee" => MoneyFormatter::formatNumericAmount($shippingFee),
                    ],
                ],
            ],
            "invoice" => "NONE",
            "vas" => [
                ConstantSystem::EXTRA_PRICE_NTN
            ],
            "deliveryPostcode" => $postOffice
        ];
    }

    private function buildBodyServicePrice($variants, $warehouse, $address, $totalPrice): array
    {
        $provinceCode = $address['province_code'];
        $districtCode = $address['district_code'];
        $communesCode = $address['commune_code'];
        $provinceId = $address['province_id'];
        $districtId = $address['district_id'];
        $communesId = $address['commune_id'];
        $provinceName = $address['province'];
        $districtName = $address['district'];
        $communesName = $address['commune'];

        $warehouseLocation = json_decode($warehouse->location);

        $warehouseProvinceCode = $warehouseLocation->province_code;
        $warehouseDistrictCode = $warehouseLocation->district_code;
        $warehouseCommunesCode = $warehouseLocation->commune_code;
        $warehouseProvinceId = $warehouseLocation->province_id;
        $warehouseDistrictId = $warehouseLocation->district_id;
        $warehouseCommunesId = $warehouseLocation->commune_id;
        $warehouseProvinceName = $warehouseLocation->province_name;
        $warehouseDistrictName = $warehouseLocation->district_name;
        $warehouseCommunesName = $warehouseLocation->commune_name;

        $totalWeight = $variants->sum('weight');
        $totalWidth = $variants->sum('width');
        $totalHeight = $variants->sum('height');
        $totalLength = $variants->sum('length');

        return [
            "product" => [
                "weight" => $totalWeight ?? 0,
                "length" => $totalLength ?? 0,
                "width" => $totalWidth ?? 0,
                "height" => $totalHeight ?? 0,
                "type" => "GOODS",
                "moneyCollection" => MoneyFormatter::formatNumericAmount($totalPrice),
                "price" => MoneyFormatter::formatNumericAmount($totalPrice),
            ],
            "fromLocation" => [
                ["id" => $warehouseCommunesId, "code" => $warehouseCommunesCode, "name" => $warehouseCommunesName, "type" => "COMMUNE", "level" => 3],
                ["id" => $warehouseDistrictId, "code" => $warehouseDistrictCode, "name" => $warehouseDistrictName, "type" => "DISTRICT", "level" => 2],
                ["id" => $warehouseProvinceId, "code" => $warehouseProvinceCode, "name" => $warehouseProvinceName, "type" => "PROVINCE", "level" => 1],
                ["type" => "NATIONAL", "name" => "Cambodia", "code" => "KH", "level" => 0]
            ],
            "toLocation" => [
                ["id" => $provinceId, "code" => $provinceCode, "type" => "PROVINCE", "name" => $provinceName, "level" => 1],
                ["id" => $districtId, "code" => $districtCode, "type" => "DISTRICT", "name" => $districtName, "level" => 2],
                ["id" => $communesId, "code" => $communesCode, "type" => "COMMUNE", "name" => $communesName, "level" => 3],
                ["type" => "NATIONAL", "name" => "Cambodia", "code" => "KH", "level" => 0]
            ],
            "isDomestic" => true,
        ];
    }

    private function getOrderStatus(int|string $input): OrderStatus
    {
        static $map = null;

        if ($map === null) {
            $map = [];

            foreach (OrderStatus::cases() as $status) {

                // map VTP code (int)
                foreach ($status->meta()['orderCodeVTP'] as $vtpCode) {
                    $map[$vtpCode] = $status;
                }

                // map internal code (string)
                $map[$status->value] = $status;
            }
        }

        return $map[$input] ?? OrderStatus::UNKNOWN;
    }

    private function updateCheckoutStatus($sellerOrder, $orderStatus, $orderCode): void
    {
        DB::transaction(function () use ($sellerOrder, $orderStatus, $orderCode) {
            $checkout = Checkout::where('id', $sellerOrder->checkout)
                ->lockForUpdate()
                ->firstOrFail();
            if (
                $orderStatus->value == OrderStatus::PACKAGING->value || $orderStatus->value == OrderStatus::HANDOVER->value
            ) {
                $checkoutData = [
                    'status' => CheckoutStatus::PACKAGING->value,
                    'payment_status' => CheckoutPaymentStatus::PROCESSING->value,
                    'update_at' => now()
                ];
                Log::info(sprintf('udpate status checkout with order code: %s', $orderCode), $checkoutData);

                $checkout->update($checkoutData);
            } else if (
                $orderStatus->value == OrderStatus::DELIVERING->value || $orderStatus->value == OrderStatus::READY_TO_SHIP->value
            ) {
                $checkoutData = [
                    'status' => CheckoutStatus::IN_DELIVERY->value,
                    'payment_status' => CheckoutPaymentStatus::PROCESSING->value,
                    'update_at' => now()
                ];
                Log::info(sprintf('udpate status checkout with order code: %s', $orderCode), $checkoutData);

                $checkout->update($checkoutData);
            } else if (
                $orderStatus->value == OrderStatus::DELIVERED->value
            ) {
                $checkoutData = [
                    'status' => CheckoutStatus::DELIVERED->value,
                    'payment_status' => CheckoutPaymentStatus::COMPLETED->value,
                    'update_at' => now()
                ];
                Log::info(sprintf('udpate status checkout with order code: %s', $orderCode), $checkoutData);
                $checkout->update($checkoutData);
            } else if ($orderStatus->value == OrderStatus::RETURNED->value) {
                $checkoutData = [
                    'status' => CheckoutStatus::CANCELLED->value,
                    'payment_status' => CheckoutPaymentStatus::CANCELLED->value,
                    'update_at' => now()
                ];
                Log::info(sprintf('udpate status checkout with order code: %s', $orderCode), $checkoutData);
                $checkout->update($checkoutData);
            }
        });
    }
}
