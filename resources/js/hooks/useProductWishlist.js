import { useCallback, useMemo } from "react";

import { useWishlistModal } from "@/Contexts/WishlistModalContext";
import { getWishlistItemKey } from "@/stores/wishlistStore";

export default function useProductWishlist(product) {
    const { toggleItem, items: wishlistItems } = useWishlistModal();

    const referenceKey = useMemo(() => getWishlistItemKey(product), [product]);

    const isWishlisted = useMemo(() => {
        if (!referenceKey) {
            return false;
        }

        return wishlistItems.some((item) => {
            if (item.referenceKey && item.referenceKey === referenceKey) {
                return true;
            }

            if (item.variantId && referenceKey === `variant:${item.variantId}`) {
                return true;
            }

            if (item.productId && referenceKey === `product:${item.productId}`) {
                return true;
            }

            return false;
        });
    }, [referenceKey, wishlistItems]);

    const handleToggleWishlist = useCallback(() => {
        if (!product) {
            return;
        }

        toggleItem(product);
    }, [product, toggleItem]);

    return {
        isWishlisted,
        handleToggleWishlist,
    };
}
