export function useVariantData(product = {}, selectedVariant = null, mediaVariant = null) {
    const gallery =
        (mediaVariant?.gallery?.length ? mediaVariant.gallery : null) ?? product?.gallery ?? [];

    const primaryImage =
        mediaVariant?.primary_image ??
        mediaVariant?.image ??
        mediaVariant?.image_url ??
        gallery?.[0] ??
        product?.image ??
        null;

    const price = Number(selectedVariant?.price ?? product?.price ?? 0);

    const oldPrice = Number(selectedVariant?.old_price ?? product?.old_price ?? 0);

    const priceDisplay = selectedVariant?.price_display ?? product?.price_display ?? null;
    const oldPriceDisplay =
        selectedVariant?.old_price_display ?? product?.old_price_display ?? null;

    return {
        gallery,
        primaryImage,
        price,
        oldPrice,
        priceDisplay,
        oldPriceDisplay,
    };
}
