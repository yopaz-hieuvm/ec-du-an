import { QuantityControlButton } from "../QuantityControlButton";
import { useI18n } from "@/Contexts/I18nContext";
import starSvg from "@/images/products/star.svg";

export default function OrderSummary({
    sellers,
    subtotalDisplay,
    shippingDisplay,
    totalDisplay,
    incrementItem,
    decrementItem,
    quantityControlsDisabled = false,
    showTotals = true,
    showTitle = true,
}) {
    const { t } = useI18n();

    if (!sellers.length) {
        return null;
    }

    const subtotalLabel = subtotalDisplay;
    const shippingCostDisplay = shippingDisplay;
    const totalLabel = totalDisplay;
    const shippingLabelText = t("checkout.orderSummary.shippingFee", "Shipping fee:");

    return (
        <div className="rounded-[8px] border border-[#E6E6E6] p-4 text-dark sm:p-6">
            {showTitle ? (
                <h3 className="text-[20px] font-[600] sm:text-[24px]">
                    {t("checkout.sections.orderSummary", "Order Summary")}
                </h3>
            ) : null}
            <div className={`${showTitle ? "mt-4 sm:mt-5" : ""} space-y-4`}>
                {sellers.map((seller) => {
                    const sellerKey = seller.id ?? seller.name;
                    const sellerLogo =
                        seller.logo ??
                        seller.avatar ??
                        seller.image ??
                        seller.image_url ??
                        seller.imageUrl ??
                        seller.items?.[0]?.image ??
                        null;
                    const sellerInitials = seller.name?.slice(0, 2)?.toUpperCase() ?? "MS";
                    const ratingValue = Number(seller.rating ?? seller.rate ?? 0);
                    const displayRating = Number.isFinite(ratingValue)
                        ? ratingValue.toFixed(1).replace(/\.0$/, "")
                        : "0";
                    const reviewsRaw =
                        seller.reviews_count ??
                        seller.reviewsCount ??
                        seller.review_count ??
                        seller.reviews ??
                        0;
                    const reviewsCount = Number.isFinite(Number(reviewsRaw))
                        ? Number(reviewsRaw)
                        : 0;
                    const reviewLabel = t("orderStatus.summary.reviews", {
                        fallback: "({{count}} Reviews)",
                        values: { count: reviewsCount },
                    });

                    return (
                        <div key={sellerKey} className="space-y-3">
                            <div className="flex items-start gap-3 rounded-[6px] bg-[#DDE8FF] px-4 py-3 text-gray-900 sm:items-center">
                                {sellerLogo ? (
                                    <img
                                        src={sellerLogo}
                                        alt={seller.name}
                                        className="h-9 w-9 rounded-full object-cover bg-white shadow shrink-0"
                                    />
                                ) : (
                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1890FF] text-sm font-semibold text-white">
                                        {sellerInitials}
                                    </div>
                                )}

                                <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                                    <span className="truncate text-[14px] font-[600] text-dark sm:max-w-[150px]">
                                        {seller.name}
                                    </span>

                                    <span className="hidden text-[#A3AED0] sm:inline">•</span>

                                    <div className="flex items-center gap-2 text-xs text-[#5A5A5A]">
                                        <img
                                            src={starSvg}
                                            alt=""
                                            aria-hidden="true"
                                            className="h-4 w-4 sm:h-5 sm:w-5"
                                        />
                                        <span>{displayRating}</span>
                                        <span className="text-[#A3AED0]">•</span>
                                        <span>{reviewLabel}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-3">
                                {(seller.items ?? []).map((item) => (
                                    <div
                                        key={item.id}
                                        className="flex gap-3 rounded-[8px] bg-white py-[10px] sm:flex-row sm:items-start"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="relative h-[83px] w-[83px] lg:h-[107px] lg:w-[107px]">
                                                <div className="h-full w-full overflow-hidden rounded-[8px] border border-[#E6E6E6] bg-[#F8F8F8]">
                                                    <img
                                                        src={item.image}
                                                        alt={item.name}
                                                        className="h-full w-full object-cover"
                                                    />
                                                </div>
                                                <span className="absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#FFF1F0] text-xs font-semibold text-[#A8071A]">
                                                    {item.quantity ?? 1}
                                                </span>
                                            </div>
                                        </div>
                                        <div className="flex-1 space-y-2 text-[14px] text-[#3B3B3B]">
                                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="text-sm font-medium text-gray-900">
                                                    {item.product_name}
                                                </div>

                                                <div className="hidden text-[14px] font-[500] text-gray-900 sm:block sm:text-right">
                                                    {item.unit_price_formatted}
                                                </div>
                                            </div>
                                            <div className="flex flex-wrap gap-2 text-[10px] text-[#808080]">
                                                {item.variant_name}
                                            </div>
                                            <div className="flex items-center justify-between sm:hidden">
                                                <div className="text-[14px] font-[500] text-gray-900">
                                                    {item.unit_price_formatted}
                                                </div>
                                                <QuantityControlButton
                                                    quantity={item.quantity ?? 1}
                                                    onDecrement={() => decrementItem(item.id)}
                                                    onIncrement={() => incrementItem(item.id)}
                                                    disabled={quantityControlsDisabled}
                                                    className="justify-start"
                                                />
                                            </div>
                                            <QuantityControlButton
                                                quantity={item.quantity ?? 1}
                                                onDecrement={() => decrementItem(item.id)}
                                                onIncrement={() => incrementItem(item.id)}
                                                disabled={quantityControlsDisabled}
                                                className="hidden justify-start sm:inline-flex"
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>

            {showTotals ? (
                <div className="mt-5 border-t border-gray-100 pt-4 text-sm text-[#5A5A5A] sm:mt-6">
                    <div className="flex items-center justify-between py-3 text-[14px] text-dark">
                        <span>{t("checkout.orderSummary.subtotal", "Subtotal:")}</span>
                        <span className="font-medium text-gray-900">{subtotalLabel}</span>
                    </div>
                    <div className="flex items-center justify-between py-3 text-[14px] text-dark">
                        <span className="text-[14px]">{shippingLabelText}</span>
                        <span className="font-medium text-gray-900">
                            {shippingCostDisplay ?? "-"}
                        </span>
                    </div>
                    <div className="flex items-center justify-between text-[16px] font-[500] text-dark border-t border-gray-50 pt-4 pb-3">
                        <span>{t("checkout.orderSummary.total", "Total")}:</span>
                        <span className="text-[20px] font-semibold">{totalLabel}</span>
                    </div>
                </div>
            ) : null}
        </div>
    );
}
