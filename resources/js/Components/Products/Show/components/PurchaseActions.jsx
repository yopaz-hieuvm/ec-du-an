import { QuantityControlButton } from "@/Components/QuantityControlButton";
import AddToWishlistSoftButton from "@/Components/product/AddToWishlistSoftButton";
import { useI18n } from "@/Contexts/I18nContext";

export default function PurchaseActions({
    quantity,
    onIncrement,
    onDecrement,
    canPurchase,
    requiresVariantSelection = false,
    hasSelectedVariant = false,
    isOutOfStock = false,
    onAddToCart,
    onBuyNow,
    buyNowLoading = false,
    buyNowError = null,
    isWishlisted,
    onToggleWishlist,
    onVariantSelectionRequired,
}) {
    const { t } = useI18n();
    const addToCartLabel = t("product.addToCart", {
        fallback: "Add To Cart",
    });
    const buyNowLabel = t("product.buyNow", "Buy Now");

    const notifyVariantRequired = () => {
        onVariantSelectionRequired?.();
    };

    const handleAddClick = () => {
        if (!canPurchase) {
            if (isOutOfStock) {
                return;
            }
            notifyVariantRequired();
            return;
        }

        if (requiresVariantSelection && !hasSelectedVariant) {
            notifyVariantRequired();
            return;
        }

        onAddToCart?.();
    };

    const handleBuyClick = () => {
        if (!canPurchase || buyNowLoading) {
            if (isOutOfStock) {
                return;
            }
            notifyVariantRequired();
            return;
        }

        if (requiresVariantSelection && !hasSelectedVariant) {
            notifyVariantRequired();
            return;
        }

        onBuyNow?.();
    };

    return (
        <div className="border-t pt-[18px] mt-2 space-y-3">
            <div className="flex flex-wrap items-center gap-4">
                <QuantityControlButton
                    quantity={quantity}
                    onIncrement={onIncrement}
                    onDecrement={onDecrement}
                    min={1}
                    mobilePaddingClass="py-[10px] px-[8px]"
                />
                <button
                    type="button"
                    onClick={handleAddClick}
                    disabled={isOutOfStock || !canPurchase}
                    className={`flex w-[178px] flex-1 items-center justify-center gap-2 rounded-full px-6 py-[13px] text-sm font-semibold transition lg:py-4 lg:text-base ${
                        isOutOfStock || !canPurchase
                            ? "cursor-not-allowed bg-[#F5F5F5] text-[#BFBFBF]"
                            : "bg-primary text-white hover:bg-secondary"
                    }`}
                >
                    <svg
                        width="20"
                        height="16"
                        viewBox="0 0 20 16"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                    >
                        <path
                            d="M16.22 7.54571C18.2696 7.54571 20 5.83 20 3.77286C20 1.70071 18.2918 0 16.22 0C14.1554 0 12.4471 1.70071 12.4471 3.77286C12.4471 5.845 14.1554 7.54571 16.22 7.54571ZM6.03786 12.2911H14.705C14.9943 12.2911 15.2468 12.0536 15.2468 11.7339C15.2468 11.415 14.9943 11.1771 14.705 11.1771H6.16429C5.74071 11.1771 5.48821 10.88 5.41429 10.4271L5.29536 9.6475H14.7196C15.4921 9.6475 15.9971 9.31321 16.2571 8.71893L16.3164 8.56285C13.5686 8.55571 11.4296 6.43893 11.4296 3.77286C11.4296 3.55 11.4445 3.32714 11.4743 3.10429H4.34464L4.20357 2.16143C4.11429 1.58929 3.92143 1.29964 3.16393 1.29964H0.549643C0.2525 1.29964 0 1.55964 0 1.85679C0 2.16107 0.2525 2.42107 0.549643 2.42107H3.05964L4.24821 10.5757C4.40393 11.6304 4.96107 12.2914 6.03786 12.2914M16.2271 6.22393C15.9675 6.22393 15.7371 6.04571 15.7371 5.76321V4.22607H14.3186C14.1986 4.22551 14.0838 4.17761 13.999 4.09281C13.9142 4.008 13.8663 3.89315 13.8657 3.77321C13.8657 3.52071 14.0661 3.3125 14.3186 3.3125H15.7371V1.77536C15.7371 1.49321 15.9675 1.3225 16.2275 1.3225C16.4871 1.3225 16.7096 1.49321 16.7096 1.77536V3.31286H18.1286C18.3811 3.31286 18.5893 3.52071 18.5893 3.77321C18.5893 4.01821 18.3811 4.22607 18.1286 4.22607H16.71V5.76357C16.71 6.04571 16.4871 6.22429 16.2275 6.22429M5.42143 14.6975C5.41956 14.856 5.44941 15.0133 5.50921 15.1601C5.56902 15.307 5.65758 15.4404 5.76968 15.5525C5.88178 15.6646 6.01517 15.7531 6.16199 15.8129C6.30882 15.8727 6.46612 15.9026 6.62464 15.9007C6.78307 15.9021 6.94018 15.8719 7.08681 15.8119C7.23343 15.7519 7.36664 15.6633 7.47865 15.5513C7.59066 15.4392 7.67923 15.306 7.73919 15.1593C7.79914 15.0127 7.82929 14.8556 7.82786 14.6971C7.82847 14.5389 7.79776 14.3822 7.73748 14.2359C7.6772 14.0897 7.58856 13.9568 7.47667 13.845C7.36477 13.7331 7.23184 13.6446 7.08554 13.5844C6.93925 13.5242 6.78248 13.4936 6.62429 13.4943C6.46592 13.493 6.30888 13.5232 6.16232 13.5832C6.01575 13.6432 5.8826 13.7317 5.77064 13.8437C5.65867 13.9557 5.57013 14.0889 5.51017 14.2355C5.45022 14.3821 5.42005 14.5391 5.42143 14.6975ZM12.3579 14.6975C12.3579 15.3732 12.9 15.9007 13.5757 15.9007C13.7342 15.9021 13.8913 15.872 14.038 15.812C14.1847 15.752 14.3179 15.6634 14.43 15.5514C14.542 15.4393 14.6306 15.3061 14.6906 15.1594C14.7506 15.0127 14.7807 14.8556 14.7793 14.6971C14.7799 14.5389 14.7492 14.3822 14.6889 14.2359C14.6286 14.0897 14.54 13.9568 14.4281 13.845C14.3162 13.7331 14.1833 13.6446 14.037 13.5844C13.8907 13.5242 13.7339 13.4936 13.5757 13.4943C12.9 13.4943 12.3579 14.0289 12.3579 14.6975Z"
                            fill="white"
                        />
                    </svg>
                    {addToCartLabel}
                </button>
                <AddToWishlistSoftButton isWishlisted={isWishlisted} onToggle={onToggleWishlist} />
            </div>
            <div className="mt-[18px] border-b border-[#E6E6E6] pb-[18px]">
                <button
                    type="button"
                    onClick={handleBuyClick}
                    disabled={buyNowLoading || isOutOfStock || !canPurchase}
                    className={`w-full rounded-full py-[13px] text-sm font-[600] transition lg:py-4 lg:text-[16px] ${
                        buyNowLoading || isOutOfStock || !canPurchase
                            ? "cursor-not-allowed bg-[#FFE6E8] text-[#B93A42]/70"
                            : "bg-[#FFF1F0] text-[#DB1A21] hover:bg-[#ffe1e3]"
                    }`}
                >
                    {buyNowLoading
                        ? t("product.buyNowProcessing", "Preparing checkout…")
                        : buyNowLabel}
                </button>
                {buyNowError ? <p className="mt-2 text-sm text-[#DB1A21]">{buyNowError}</p> : null}
            </div>
        </div>
    );
}
