import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import { compareStore, useCompareStore } from "@/stores/compareStore";

const CompareContext = createContext(null);

const resolveCompareUrl = () => {
    if (typeof route === "function") {
        return route("compare.index");
    }

    return "/compare";
};

export function CompareProvider({ children, initialCompare }) {
    const [isReady, setIsReady] = useState(false);
    const { items } = useCompareStore((state) => ({
        items: state.items,
    }));

    useEffect(() => {
        compareStore.actions.hydrate(initialCompare).finally(() => {
            setIsReady(true);
        });
    }, [initialCompare]);

    const addItem = useCallback(async (product) => {
        const variantId =
            product?.variantId ??
            product?.defaultVariantId ??
            product?.defaultVariant?.id ??
            product?.variants?.[0]?.id ??
            null;

        if (variantId) {
            return compareStore.actions.addVariant(variantId);
        }

        if (product?.id) {
            return compareStore.actions.addProduct(product.id);
        }

        return null;
    }, []);

    const removeItem = useCallback((key) => {
        return compareStore.actions.remove(key);
    }, []);

    const openComparePage = useCallback(() => {
        router.visit(resolveCompareUrl());
    }, []);

    const value = useMemo(
        () => ({
            ready: isReady,
            items,
            addItem,
            removeItem,
            openComparePage,
        }),
        [isReady, items, addItem, removeItem, openComparePage]
    );

    return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
    const context = useContext(CompareContext);

    if (!context) {
        throw new Error("useCompare must be used within CompareProvider.");
    }

    return context;
}
