import { useCallback, useMemo } from "react";

import { useCompare } from "@/Contexts/CompareContext";

export default function useProductCompare(product) {
    const {
        addItem: addCompareItem,
        removeItem: removeCompareItem,
        items: compareItems,
    } = useCompare();

    const matchedItem = useMemo(() => {
        if (!product?.id) {
            return null;
        }

        return (
            compareItems.find((item) => {
                if (!item?.productId) {
                    return false;
                }

                return Number(item.productId) === Number(product.id);
            }) ?? null
        );
    }, [compareItems, product?.id]);

    const isCompared = Boolean(matchedItem);

    const handleToggleCompare = useCallback(() => {
        if (!product) {
            return;
        }

        if (matchedItem) {
            removeCompareItem(matchedItem);
            return;
        }

        addCompareItem(product);
    }, [addCompareItem, matchedItem, product, removeCompareItem]);

    return {
        isCompared,
        handleToggleCompare,
    };
}
