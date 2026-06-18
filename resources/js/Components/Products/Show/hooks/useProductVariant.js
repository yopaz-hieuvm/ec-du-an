import { useEffect, useMemo, useRef } from "react";

const getVariantIdFromQuery = () => {
    if (typeof window === "undefined") {
        return null;
    }
    return new URLSearchParams(window.location.search).get("variant_id");
};

export function useProductVariant(product, attributeState) {
    const {
        selectedValues,
        setSelectedValues,
        attributeValueToCode,
        visualAttributeCodes,
        totalAttributeCount,
        hasClearedSelection,
    } = attributeState;

    const productVariants = useMemo(
        () => (Array.isArray(product?.variants) ? product.variants : []),
        [product?.variants]
    );

    const defaultVariant = useMemo(
        () => productVariants.find((variant) => variant.is_default) ?? null,
        [productVariants]
    );

    const variantIdFromQuery = useMemo(getVariantIdFromQuery, []);

    const variantFromQuery = useMemo(() => {
        if (!variantIdFromQuery) {
            return null;
        }

        return (
            productVariants.find(
                (variant) =>
                    String(variant.id) === String(variantIdFromQuery) ||
                    String(variant.sku) === String(variantIdFromQuery)
            ) ?? null
        );
    }, [productVariants, variantIdFromQuery]);

    const initialSelectionAppliedRef = useRef(false);

    useEffect(() => {
        if (hasClearedSelection || initialSelectionAppliedRef.current) {
            return;
        }

        const sourceVariant = variantFromQuery ?? defaultVariant;
        if (!sourceVariant || !Array.isArray(sourceVariant.attribute_value_ids)) {
            return;
        }

        if (
            totalAttributeCount &&
            sourceVariant.attribute_value_ids.length !== totalAttributeCount
        ) {
            return;
        }

        const nextSelection = sourceVariant.attribute_value_ids.reduce((map, valueId) => {
            const code = attributeValueToCode[valueId];
            if (code) {
                map[code] = valueId;
            }
            return map;
        }, {});

        setSelectedValues(nextSelection);
        initialSelectionAppliedRef.current = true;
    }, [
        variantFromQuery,
        defaultVariant,
        attributeValueToCode,
        hasClearedSelection,
        totalAttributeCount,
        setSelectedValues,
    ]);

    const selectionEntries = useMemo(
        () => Object.entries(selectedValues).filter(([, value]) => value != null),
        [selectedValues]
    );

    const selectedVariant = useMemo(() => {
        if (!productVariants.length) {
            return null;
        }

        if (selectionEntries.length === 0) {
            if (variantFromQuery && !hasClearedSelection) {
                return variantFromQuery;
            }

            return !hasClearedSelection ? defaultVariant : null;
        }

        if (selectionEntries.length < totalAttributeCount) {
            return null;
        }

        return (
            productVariants.find((variant) => {
                if (!Array.isArray(variant.attribute_value_ids)) {
                    return false;
                }

                return selectionEntries.every(([, valueId]) =>
                    variant.attribute_value_ids.includes(valueId)
                );
            }) ??
            defaultVariant ??
            null
        );
    }, [
        productVariants,
        selectionEntries,
        defaultVariant,
        variantFromQuery,
        hasClearedSelection,
        totalAttributeCount,
    ]);

    const visualVariant = useMemo(() => {
        if (!visualAttributeCodes.length) {
            return null;
        }

        const selectedVisualValues = visualAttributeCodes
            .map((code) => selectedValues[code])
            .filter((valueId) => valueId != null);

        if (!selectedVisualValues.length) {
            return null;
        }

        return (
            productVariants.find((variant) => {
                if (!Array.isArray(variant.attribute_value_ids)) {
                    return false;
                }

                return selectedVisualValues.every((valueId) =>
                    variant.attribute_value_ids.includes(valueId)
                );
            }) ?? null
        );
    }, [productVariants, selectedValues, visualAttributeCodes]);

    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }

        const url = new URL(window.location.href);
        const currentParam = url.searchParams.get("variant_id");
        const nextParam = selectedVariant?.id ? String(selectedVariant.id) : null;

        if (nextParam) {
            if (currentParam !== nextParam) {
                url.searchParams.set("variant_id", nextParam);
                window.history.replaceState({}, "", url);
            }
        } else if (currentParam) {
            url.searchParams.delete("variant_id");
            window.history.replaceState({}, "", url);
        }
    }, [selectedVariant]);

    return {
        productVariants,
        selectedVariant,
        displayVariant: visualVariant ?? selectedVariant,
        requiresVariantSelection: productVariants.length > 0,
    };
}
