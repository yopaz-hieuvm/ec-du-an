import { useMemo, useState } from "react";

const normalizeAttributes = (rawAttributes) => {
    if (!Array.isArray(rawAttributes)) {
        return [];
    }

    return rawAttributes
        .map((attribute) => {
            if (attribute?.values && Array.isArray(attribute.values.data)) {
                return {
                    ...attribute,
                    values: attribute.values.data,
                };
            }

            if (Array.isArray(attribute?.values)) {
                return attribute;
            }

            return {
                ...attribute,
                values: [],
            };
        })
        .filter((attribute) => attribute.values.length > 0);
};

export function useProductAttributes(product) {
    const [selectedValues, setSelectedValues] = useState({});
    const [hasClearedSelection, setHasClearedSelection] = useState(false);

    const attributes = useMemo(
        () => normalizeAttributes(product?.attributes),
        [product?.attributes]
    );

    const attributeValueToCode = useMemo(() => {
        return attributes.reduce((map, attribute) => {
            attribute.values.forEach((value) => {
                map[value.id] = attribute.code;
            });
            return map;
        }, {});
    }, [attributes]);

    const visualAttributeCodes = useMemo(
        () =>
            attributes
                .filter((attribute) => attribute.is_visual)
                .map((attribute) => attribute.code),
        [attributes]
    );

    const selectAttribute = (attributeCode, valueId) => {
        if (!attributeCode) {
            return;
        }
        setSelectedValues((current) => ({
            ...current,
            [attributeCode]: valueId,
        }));
        setHasClearedSelection(false);
    };

    const clearSelection = () => {
        setSelectedValues({});
        setHasClearedSelection(true);
    };

    const hasSelectedAttributes = useMemo(
        () => Object.values(selectedValues).some(Boolean),
        [selectedValues]
    );

    return {
        attributes,
        selectedValues,
        selectAttribute,
        clearSelection,
        hasSelectedAttributes,
        attributeValueToCode,
        visualAttributeCodes,
        totalAttributeCount: attributes.length,
        setSelectedValues,
        hasClearedSelection,
    };
}
