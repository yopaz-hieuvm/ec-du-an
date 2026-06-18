export default function PriceBlock({ product, selectedVariant }) {
    if (!product) return null;

    const flashSale = product.flash_sale ?? null;
    const hasFlashSale = Boolean(flashSale?.is_flash_sale);

    const discountPercent =
        flashSale?.discount_percent ?? flashSale?.discountPercent ?? flashSale?.percent ?? null;

    // 1. Nếu có variant → dùng giá variant
    const finalPriceLabel = selectedVariant?.price_display ?? product.price_display;

    // Old price = giá gốc, không dùng final_price
    const originalPriceLabel = selectedVariant?.old_price_display ?? product.old_price_display;

    // Giữ logic flash sale badge như cũ (không tính giá)

    return (
        <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
                <span className="text-[24px] lg:text-[26px] font-semibold text-[#DB1A21] md:text-[28px]">
                    {finalPriceLabel}
                </span>
                {originalPriceLabel && (
                    <span className="text-[16px] font-normal text-[#B3B3B3] line-through md:text-[18px]">
                        {originalPriceLabel}
                    </span>
                )}
                {hasFlashSale && discountPercent ? (
                    <span className="ml-1 inline-flex items-center justify-center rounded-[30px] bg-[#EA4B481A] px-3 py-[3px] text-sm font-medium leading-[150%] text-[#DB1A21]">
                        {Math.round(discountPercent)}% Off
                    </span>
                ) : null}
            </div>
        </div>
    );
}
