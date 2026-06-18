import { useEffect, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { useCartModal } from "@/Contexts/CartModalContext";
import { useI18n } from "@/Contexts/I18nContext";
import cartPlus from "@/assets/icons/cart-plus.svg";

const MIN_SCROLL_TO_SHOW = 320;
const STICKY_VISIBILITY_EVENT = "product-sticky-visibility";
const getCheckoutUrl = () => (typeof route === "function" ? route("checkout.index") : "/checkout");

const formatCurrency = (value) => {
    return value == null ? "" : String(value);
};

export default function ProductDetailStickyBar({
    product,
    quantity = 1,
    selectedVariant,
    displayVariant,
    canPurchase = true,
    requiresVariantSelection = false,
    hasSelectedVariant = false,
    isOutOfStock = false,
    onAddToCart,
    onBuyNow,
    buyNowLoading = false,
    buyNowError = null,
    onVariantSelectionRequired,
    variantSelectionErrorMessage,
}) {
    const { addItem } = useCartModal();
    const [visible, setVisible] = useState(false);
    const [showError, setShowError] = useState(false);
    const { t } = useI18n();
    const buyNowLabel = t("product.buyNow", "Buy Now");
    const errorMessage =
        variantSelectionErrorMessage ||
        t("product.selectVariantFirst", "Please select product variation first");

    useEffect(() => {
        let ticking = false;
        const handler = () => {
            if (!ticking) {
                window.requestAnimationFrame(() => {
                    const scrollTop = window.scrollY || document.documentElement.scrollTop;
                    setVisible(scrollTop > MIN_SCROLL_TO_SHOW);
                    ticking = false;
                });
                ticking = true;
            }
        };

        handler();
        window.addEventListener("scroll", handler, { passive: true });

        return () => {
            window.removeEventListener("scroll", handler);
        };
    }, []);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }
        window.dispatchEvent(new CustomEvent(STICKY_VISIBILITY_EVENT, { detail: visible }));
    }, [visible]);

    useEffect(() => {
        if (typeof window === "undefined") {
            return () => {};
        }

        return () => {
            window.dispatchEvent(new CustomEvent(STICKY_VISIBILITY_EVENT, { detail: false }));
        };
    }, []);

    // Hide error when user selects a variant
    useEffect(() => {
        if (hasSelectedVariant && showError) {
            setShowError(false);
        }
    }, [hasSelectedVariant, showError]);

    const priceLabel = useMemo(() => {
        if (selectedVariant?.price_display) return selectedVariant.price_display;
        if (displayVariant?.price_display) return displayVariant.price_display;
        if (selectedVariant?.price != null) return formatCurrency(selectedVariant.price);
        if (displayVariant?.price != null) return formatCurrency(displayVariant.price);
        if (product?.price_display) return product.price_display;
        return product?.price != null ? formatCurrency(product.price) : "";
    }, [product, selectedVariant, displayVariant]);

    const oldPriceLabel = useMemo(() => {
        if (selectedVariant?.old_price_display) return selectedVariant.old_price_display;
        if (displayVariant?.old_price_display) return displayVariant.old_price_display;
        if (selectedVariant?.oldPrice != null) return formatCurrency(selectedVariant.oldPrice);
        if (displayVariant?.oldPrice != null) return formatCurrency(displayVariant.oldPrice);
        if (product?.old_price_display) return product.old_price_display;
        return product?.oldPrice != null ? formatCurrency(product.oldPrice) : null;
    }, [product, selectedVariant, displayVariant]);

    const thumbnailSrc = useMemo(() => {
        return (
            displayVariant?.image ??
            displayVariant?.thumbnail ??
            selectedVariant?.image ??
            selectedVariant?.thumbnail ??
            product?.image ??
            null
        );
    }, [displayVariant, product, selectedVariant]);

    if (!product) {
        return null;
    }

    const handleAdd = () => {
        if (!canPurchase) {
            if (isOutOfStock) {
                return;
            }
            setShowError(true);
            onVariantSelectionRequired?.();
            return;
        }

        if (requiresVariantSelection && !hasSelectedVariant) {
            setShowError(true);
            onVariantSelectionRequired?.();
            return;
        }
        setShowError(false);

        if (typeof onAddToCart === "function") {
            onAddToCart();
            return;
        }

        addItem(product, {
            quantity,
            variantId: selectedVariant?.id,
        });
    };

    const handleBuyNow = () => {
        if (!canPurchase || buyNowLoading) {
            if (isOutOfStock) {
                return;
            }
            setShowError(true);
            onVariantSelectionRequired?.();
            return;
        }

        if (requiresVariantSelection && !hasSelectedVariant) {
            setShowError(true);
            onVariantSelectionRequired?.();
            return;
        }
        setShowError(false);

        if (typeof onBuyNow === "function") {
            onBuyNow();
            return;
        }

        addItem(product, {
            quantity,
            variantId: selectedVariant?.id,
            openCartOnAdd: false,
        });
        router.visit(getCheckoutUrl());
    };

    return (
        <div
            className={`pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center transition duration-300 ease-out ${
                visible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
            }`}
        >
            <div className="pointer-events-none fixed inset-x-0 bottom-0 z-50 border border-gray-100 bg-white px-4 py-4 shadow-[0_8px_24px_rgba(0,0,0,0.08)]">
                <div
                    className={`pointer-events-auto mx-auto flex w-full max-w-[1320px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between lg:gap-4`}
                >
                    <div className="w-full lg:w-auto">
                        <div className="hidden lg:flex items-center gap-3 pl-1">
                            <div className="h-12 w-12 overflow-hidden rounded-xl bg-gray-100">
                                {thumbnailSrc ? (
                                    <img
                                        src={thumbnailSrc}
                                        alt={product.name}
                                        className="h-full w-full object-cover"
                                    />
                                ) : null}
                            </div>
                            <div className="truncate">
                                <p className="truncate text-base font-semibold text-gray-900">
                                    {product.name}
                                </p>
                                <div className="flex items-center gap-2 text-sm text-gray-500">
                                    <span className="text-primary text-base font-semibold">
                                        {priceLabel}
                                    </span>
                                    {oldPriceLabel ? (
                                        <span className="text-gray-400 line-through">
                                            {oldPriceLabel}
                                        </span>
                                    ) : null}
                                </div>
                            </div>
                        </div>
                        {showError && (
                            <p className="mt-1 text-sm text-[#DB1A21] lg:mb-1">{errorMessage}</p>
                        )}
                    </div>
                    <div className="flex w-full items-center justify-center gap-4 lg:w-auto lg:justify-end lg:gap-3 pr-1">
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={isOutOfStock || !canPurchase}
                            className={`flex h-[46px] min-w-[170px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition lg:h-12 lg:min-w-[180px] lg:text-base ${
                                isOutOfStock || !canPurchase
                                    ? "cursor-not-allowed bg-[#F5F5F5] text-[#BFBFBF]"
                                    : "bg-primary text-white hover:bg-secondary"
                            }`}
                        >
                            <img src={cartPlus} className="h-5 w-5" />
                            {t("product.addToCart", {
                                fallback: "Add To Cart",
                            })}
                        </button>
                        <button
                            type="button"
                            onClick={handleBuyNow}
                            disabled={buyNowLoading || isOutOfStock || !canPurchase}
                            className={`flex h-[46px] min-w-[170px] items-center justify-center gap-2 rounded-full px-6 text-sm font-semibold transition lg:h-12 lg:min-w-[180px] lg:text-base ${
                                buyNowLoading || isOutOfStock || !canPurchase
                                    ? "cursor-not-allowed bg-[#FFE6E8] text-[#B93A42]/70"
                                    : "bg-[#FFF4F4] text-primary hover:bg-[#ffe1e3]"
                            }`}
                        >
                            {buyNowLoading
                                ? t("product.buyNowProcessing", "Preparing checkout…")
                                : buyNowLabel}
                        </button>
                    </div>
                </div>
                {buyNowError ? (
                    <p className="pointer-events-auto mt-3 text-center text-sm text-[#DB1A21] lg:text-left">
                        {buyNowError}
                    </p>
                ) : null}
            </div>
        </div>
    );
}
