import { useCallback, useMemo, useState } from "react";

export default function useProductQuickView(product) {
    const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

    const openQuickView = useCallback(() => {
        setIsQuickViewOpen(true);
    }, []);

    const closeQuickView = useCallback(() => {
        setIsQuickViewOpen(false);
    }, []);

    const tooltipId = useMemo(() => {
        const base = product?.name ?? "product";
        return `quickview-tip-${base.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    }, [product?.name]);

    return {
        isQuickViewOpen,
        openQuickView,
        closeQuickView,
        tooltipId,
    };
}
