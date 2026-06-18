import { useEffect, useMemo, useState } from "react";

const resolveGallery = (product, variant) => {
    if (variant?.gallery?.length) {
        return variant.gallery;
    }

    if (Array.isArray(product?.gallery) && product.gallery.length) {
        return product.gallery;
    }

    return [];
};

const resolvePrimaryImage = (product, variant) => {
    return (
        variant?.primary_image ??
        variant?.image ??
        variant?.image_url ??
        product?.primary_image ??
        product?.image ??
        null
    );
};

export function useProductGallery(product, selectedVariant) {
    const gallery = useMemo(
        () => resolveGallery(product, selectedVariant),
        [product, selectedVariant]
    );
    const primaryImage = useMemo(
        () => resolvePrimaryImage(product, selectedVariant) ?? gallery[0] ?? null,
        [product, selectedVariant, gallery]
    );

    const [activeImageIndex, setActiveImageIndex] = useState(0);

    useEffect(() => {
        setActiveImageIndex(0);
    }, [primaryImage]);

    const displayedImage = gallery[activeImageIndex] ?? primaryImage ?? product?.image ?? "";

    return {
        gallery,
        primaryImage,
        activeImageIndex,
        setActiveImageIndex,
        displayedImage,
    };
}
