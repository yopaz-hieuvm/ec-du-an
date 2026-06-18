import { useMemo } from "react";
import { useWishlistModal } from "@/Contexts/WishlistModalContext";

export function useWishlist(product) {
    const { toggleItem, items } = useWishlistModal();
    const productId = product?.id !== undefined && product?.id !== null ? String(product.id) : null;

    const isWishlisted = useMemo(() => {
        if (!productId) {
            return false;
        }

        return items.some((item) => {
            if (item.productId == null) {
                return false;
            }
            return String(item.productId) === productId;
        });
    }, [items, productId]);

    const toggleWishlist = () => {
        toggleItem(product);
    };

    return {
        isWishlisted,
        toggleWishlist,
    };
}
