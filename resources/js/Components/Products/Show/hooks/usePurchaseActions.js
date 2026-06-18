import { useCallback, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { useCartModal } from "@/Contexts/CartModalContext";
import { useI18n } from "@/Contexts/I18nContext";
import draftCheckoutService from "@/services/draftCheckoutService";
import { isItemOutOfStock, resolveStockCount } from "@/utils/cartAvailability";

export function usePurchaseActions(product, selectedVariant) {
    const { addItem } = useCartModal();
    const { t } = useI18n();
    const [quantity, setQuantity] = useState(1);
    const [buyNowLoading, setBuyNowLoading] = useState(false);
    const [buyNowError, setBuyNowError] = useState(null);

    const checkoutUrl = useMemo(
        () => (typeof route === "function" ? route("checkout.index") : "/checkout"),
        []
    );

    const availableStock = useMemo(() => {
        if (selectedVariant) {
            const variantCount = resolveStockCount(selectedVariant);
            if (variantCount !== null && variantCount !== undefined) {
                return variantCount;
            }
        }

        const baseCount = resolveStockCount(product);
        return baseCount ?? 0;
    }, [product, selectedVariant]);

    const isOutOfStock = isItemOutOfStock(selectedVariant || product) || availableStock <= 0;
    const requiresVariantSelection =
        Array.isArray(product?.variants) && product.variants.length > 0;
    const canPurchase = !isOutOfStock;

    const handleAddToCart = useCallback(
        (options = {}) => {
            if (isOutOfStock) {
                return;
            }

            if (requiresVariantSelection && !selectedVariant) {
                throw new Error("variant_required");
            }

            addItem(product, {
                quantity,
                variantId: selectedVariant?.id,
                ...options,
            });
        },
        [addItem, isOutOfStock, product, quantity, requiresVariantSelection, selectedVariant]
    );

    const handleBuyNow = useCallback(async () => {
        if (buyNowLoading || isOutOfStock) {
            return;
        }

        if (requiresVariantSelection && !selectedVariant) {
            setBuyNowError(
                t("product.errors.variantRequired", "Please select product variation first")
            );
            return;
        }

        setBuyNowError(null);
        setBuyNowLoading(true);

        try {
            const payload = {
                quantity,
            };

            if (selectedVariant?.id) {
                payload.product_variant_id = selectedVariant.id;
            } else if (product?.id) {
                payload.product_id = product.id;
            } else {
                throw new Error("buy_now_missing_identifier");
            }

            const draft = await draftCheckoutService.createBuyNow(payload);
            const token = draft?.token;

            if (!token) {
                throw new Error("draft_checkout_token_unavailable");
            }

            router.visit(checkoutUrl, {
                data: { draft_token: token },
            });
        } catch (error) {
            const message =
                error?.response?.data?.message ??
                t("product.errors.buyNowFailed", "Unable to start checkout. Please try again.");
            setBuyNowError(message);
        } finally {
            setBuyNowLoading(false);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [buyNowLoading, canPurchase, checkoutUrl, product?.id, quantity, selectedVariant?.id, t]);

    const incrementQuantity = () => setQuantity((prev) => Math.max(1, prev + 1));
    const decrementQuantity = () => setQuantity((prev) => Math.max(1, prev - 1));

    return {
        quantity,
        incrementQuantity,
        decrementQuantity,
        canPurchase,
        isOutOfStock,
        handleAddToCart,
        handleBuyNow,
        buyNowLoading,
        buyNowError,
        requiresVariantSelection,
    };
}
