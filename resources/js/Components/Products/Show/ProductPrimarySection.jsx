import { useCallback, useEffect, useMemo, useState } from "react";
import GallerySidebar from "@/Components/Products/Show/components/GallerySidebar";
import ProductImageDisplay from "@/Components/Products/Show/components/ProductImageDisplay";
import ProductInfoHeader from "@/Components/Products/Show/components/ProductInfoHeader";
import PriceBlock from "@/Components/Products/Show/components/PriceBlock";
import ProductOptions from "@/Components/Products/Show/components/ProductOptions";
import PurchaseActions from "@/Components/Products/Show/components/PurchaseActions";
import ProductShareMeta from "@/Components/Products/Show/components/ProductShareMeta";
import ProductDealCountdown from "@/Components/Products/Show/components/ProductDealCountdown";
import { useProductAttributes } from "@/Components/Products/Show/hooks/useProductAttributes";
import { useProductVariant } from "@/Components/Products/Show/hooks/useProductVariant";
import { useProductGallery } from "@/Components/Products/Show/hooks/useProductGallery";
import { useWishlist } from "@/Components/Products/Show/hooks/useWishlist";
import { usePurchaseActions } from "@/Components/Products/Show/hooks/usePurchaseActions";
import ProductDetailStickyBar from "@/Components/ProductDetailStickyBar";
import { useI18n } from "@/Contexts/I18nContext";

export default function ProductPrimarySection({ product, showStickyBar = true }) {
    const { t } = useI18n();
    const attributeState = useProductAttributes(product);
    const variantState = useProductVariant(product, attributeState);
    const { gallery, activeImageIndex, setActiveImageIndex, displayedImage } = useProductGallery(
        product,
        variantState.displayVariant
    );
    const wishlistState = useWishlist(product);
    const purchaseActions = usePurchaseActions(product, variantState.selectedVariant);
    const variantSelectionMessage = t(
        "product.selectVariantFirstMessage",
        "Please select product variation first"
    );
    const [variantErrorVisible, setVariantErrorVisible] = useState(false);

    const handleVariantSelectionRequired = useCallback(() => {
        if (purchaseActions.requiresVariantSelection && !variantState.selectedVariant) {
            setVariantErrorVisible(true);
        }
    }, [purchaseActions.requiresVariantSelection, variantState.selectedVariant]);

    useEffect(() => {
        if (variantState.selectedVariant && variantErrorVisible) {
            setVariantErrorVisible(false);
        }
    }, [variantErrorVisible, variantState.selectedVariant]);
    const countdownDeadline = useMemo(
        () =>
            product?.flash_sale_deadline ??
            product?.flashSaleDeadline ??
            product?.deal_deadline ??
            product?.dealDeadline ??
            product?.countdown_deadline ??
            product?.countdownDeadline ??
            product?.flash_sale?.deadline ??
            product?.flashSale?.deadline ??
            product?.countdown?.deadline ??
            null,
        [product]
    );
    const countdownSeconds = useMemo(
        () =>
            product?.flash_sale_seconds ??
            product?.flashSaleSeconds ??
            product?.deal_countdown_seconds ??
            product?.countdown_seconds ??
            product?.countdownSeconds ??
            product?.flash_sale?.seconds ??
            product?.flashSale?.seconds ??
            product?.countdown?.seconds ??
            null,
        [product]
    );
    const shouldShowCountdown = countdownDeadline || countdownSeconds;
    const totalGalleryImages = gallery.length;

    const goToPreviousImage = useCallback(() => {
        if (!totalGalleryImages) return;
        setActiveImageIndex((current) => (current === 0 ? totalGalleryImages - 1 : current - 1));
    }, [setActiveImageIndex, totalGalleryImages]);

    const goToNextImage = useCallback(() => {
        if (!totalGalleryImages) return;
        setActiveImageIndex((current) => (current === totalGalleryImages - 1 ? 0 : current + 1));
    }, [setActiveImageIndex, totalGalleryImages]);

    return (
        <>
            <section
                id="product-info"
                className="flex w-full max-w-[480px] flex-col items-start gap-6 px-4 pb-8 md:max-w-none md:flex-row md:items-start md:gap-0 md:p-4"
            >
                <GallerySidebar
                    gallery={gallery}
                    productName={product?.name}
                    activeIndex={activeImageIndex}
                    onSelect={setActiveImageIndex}
                />
                <ProductImageDisplay
                    image={displayedImage}
                    alt={product?.name ?? "Product image"}
                    gallery={gallery}
                    activeIndex={activeImageIndex}
                    onSelect={setActiveImageIndex}
                    onPrev={goToPreviousImage}
                    onNext={goToNextImage}
                />
                <div className="info flex flex-1 flex-col gap-6 lg:ml-6 ml-0">
                    <div className="flex flex-1 flex-col gap-3">
                        <ProductInfoHeader product={product} />
                        <div className="mt-2 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                            <PriceBlock
                                product={product}
                                selectedVariant={variantState.selectedVariant}
                            />
                            {shouldShowCountdown && (
                                <ProductDealCountdown
                                    deadline={countdownDeadline}
                                    durationSeconds={countdownSeconds}
                                    className="w-full justify-start md:w-auto md:justify-end"
                                />
                            )}
                        </div>
                    </div>
                    <ProductOptions
                        attributes={attributeState.attributes}
                        selectedValues={attributeState.selectedValues}
                        onSelect={attributeState.selectAttribute}
                        errorMessage={variantErrorVisible ? variantSelectionMessage : ""}
                    />
                    <PurchaseActions
                        quantity={purchaseActions.quantity}
                        onIncrement={purchaseActions.incrementQuantity}
                        onDecrement={purchaseActions.decrementQuantity}
                        canPurchase={purchaseActions.canPurchase}
                        requiresVariantSelection={purchaseActions.requiresVariantSelection}
                        hasSelectedVariant={Boolean(variantState.selectedVariant)}
                        isOutOfStock={purchaseActions.isOutOfStock}
                        onAddToCart={purchaseActions.handleAddToCart}
                        onBuyNow={purchaseActions.handleBuyNow}
                        buyNowLoading={purchaseActions.buyNowLoading}
                        buyNowError={purchaseActions.buyNowError}
                        isWishlisted={wishlistState.isWishlisted}
                        onToggleWishlist={wishlistState.toggleWishlist}
                        onVariantSelectionRequired={handleVariantSelectionRequired}
                    />
                    <ProductShareMeta
                        product={product}
                        selectedVariant={variantState.selectedVariant}
                        attributes={attributeState.attributes}
                    />
                </div>
            </section>
            {showStickyBar && (
                <ProductDetailStickyBar
                    product={product}
                    quantity={purchaseActions.quantity}
                    selectedVariant={variantState.selectedVariant}
                    displayVariant={variantState.displayVariant}
                    canPurchase={purchaseActions.canPurchase}
                    requiresVariantSelection={purchaseActions.requiresVariantSelection}
                    hasSelectedVariant={Boolean(variantState.selectedVariant)}
                    isOutOfStock={purchaseActions.isOutOfStock}
                    onAddToCart={purchaseActions.handleAddToCart}
                    onBuyNow={purchaseActions.handleBuyNow}
                    buyNowLoading={purchaseActions.buyNowLoading}
                    buyNowError={purchaseActions.buyNowError}
                    onVariantSelectionRequired={handleVariantSelectionRequired}
                />
            )}
        </>
    );
}
