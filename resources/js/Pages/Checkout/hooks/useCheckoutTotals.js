import { useMemo } from "react";

export default function useCheckoutTotals({
    draftCheckout,
    checkoutItems: checkoutItemsProp,
    checkoutSellers: checkoutSellersProp,
    summaryDisplay,
    fallbackSummaryDisplay,
    localizedShippingOptions,
    selectedShippingCode,
}) {
    const checkoutSellers = useMemo(
        () => checkoutSellersProp ?? draftCheckout?.sellers ?? [],
        [checkoutSellersProp, draftCheckout]
    );
    const checkoutItems = useMemo(
        () => checkoutItemsProp ?? draftCheckout?.items ?? [],
        [checkoutItemsProp, draftCheckout]
    );

    const totalQuantity = useMemo(
        () => checkoutItems.reduce((sum, item) => sum + Number(item.quantity ?? 0), 0),
        [checkoutItems]
    );

    const effectiveSummaryDisplay = useMemo(
        () => summaryDisplay ?? fallbackSummaryDisplay ?? {},
        [summaryDisplay, fallbackSummaryDisplay]
    );

    const subtotalLabel = useMemo(
        () => effectiveSummaryDisplay?.items_subtotal ?? null,
        [effectiveSummaryDisplay?.items_subtotal]
    );

    const shippingCostDisplay = useMemo(
        () => effectiveSummaryDisplay?.shipping_fee ?? null,
        [effectiveSummaryDisplay?.shipping_fee]
    );

    const grandTotalLabel = useMemo(
        () => effectiveSummaryDisplay?.grand_total ?? null,
        [effectiveSummaryDisplay?.grand_total]
    );

    const qrAmountLabel = useMemo(
        () => effectiveSummaryDisplay?.grand_total ?? null,
        [effectiveSummaryDisplay?.grand_total]
    );

    const selectedShippingLabel = useMemo(
        () => localizedShippingOptions.find((option) => option.id === selectedShippingCode)?.label,
        [localizedShippingOptions, selectedShippingCode]
    );

    return {
        sellers: checkoutSellers,
        checkoutItems,
        totalQuantity,
        subtotalLabel,
        shippingCostDisplay,
        grandTotalLabel,
        qrAmountLabel,
        selectedShippingLabel,
    };
}
