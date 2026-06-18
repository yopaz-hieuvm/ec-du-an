import { useMemo, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import { useCompare } from "@/Contexts/CompareContext";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";
import { useCartModal } from "@/Contexts/CartModalContext";
import useProductWishlist from "@/hooks/useProductWishlist";
import AddToWishlistSoftButton from "@/Components/product/AddToWishlistSoftButton";
import ProductStars from "@/Components/Products/Show/ProductStars";
import { resolveStockStatus } from "@/utils/stockStatus";
import homeIcon from "@/assets/icons/home.svg";
import EmptyCompareIllustration from "@/assets/icons/no-results-compare.svg";
import cartPlus from "@/assets/icons/cart-plus.svg";
import CloseButton from "@/assets/icons/close-button.svg";
import ConfirmationDialog from "@/Components/Modals/ConfirmationDialog";

const maskStyles = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    maskSize: "contain",
    WebkitMaskSize: "contain",
};

const resolveDisplayValue = (value) => {
    if (value === null || value === undefined) {
        return null;
    }

    if (typeof value === "string" || typeof value === "number") {
        return value;
    }

    if (typeof value === "object") {
        return value.label ?? value.name ?? value.status ?? value.value ?? value.text ?? null;
    }

    return null;
};

const resolveRatingValue = (rating) => {
    if (rating === null || rating === undefined) {
        return null;
    }

    if (typeof rating === "object") {
        if (rating.value != null) return Number(rating.value);
        if (rating.score != null) return Number(rating.score);
        if (rating.rating != null) return Number(rating.rating);
    }

    const numeric = Number(rating);
    return Number.isFinite(numeric) ? numeric : null;
};

const resolveReviewCount = (rating) => {
    if (rating && typeof rating === "object") {
        return (
            rating.count ??
            rating.reviews ??
            rating.total_reviews ??
            rating.totalReviews ??
            rating.reviewCount ??
            null
        );
    }

    return null;
};

const createAttributeRows = (t) => [
    {
        key: "rating",
        label: t("compare.attributes.customerFeedback", "Customer feedback"),
        render: (item) => {
            const ratingValue = resolveRatingValue(item.rating);
            if (!ratingValue) {
                return <span className="text-sm text-gray-400">-</span>;
            }

            const reviewCount = resolveReviewCount(item.rating);
            const formattedCount =
                reviewCount != null
                    ? t("compare.attributes.reviews", {
                          fallback: "{{count}} reviews",
                          values: { count: new Intl.NumberFormat().format(reviewCount) },
                      })
                    : null;

            return (
                <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                        <ProductStars rating={ratingValue} />
                        <span className="text-sm font-medium text-gray-900">
                            {ratingValue.toFixed(1)}
                        </span>
                    </div>
                    {formattedCount ? (
                        <span className="text-xs text-gray-500">{formattedCount}</span>
                    ) : null}
                </div>
            );
        },
    },
    {
        key: "price_display",
        label: t("compare.attributes.price", "Price"),
        render: (item) => {
            const price = resolveDisplayValue(item.price_display);
            const previousPrice = resolveDisplayValue(item.old_price_display);

            if (!price && !previousPrice) {
                return <span className="text-sm text-gray-400">N/A</span>;
            }

            return (
                <div className="flex flex-col lg:flex-row gap-1 lg:text-left text-center">
                    {price ? (
                        <span className="text-[16px] lg:text-[18px] font-semibold text-primary">
                            {price}
                        </span>
                    ) : null}
                    {previousPrice ? (
                        <span className="text-xs lg:text-sm text-gray-400 line-through">
                            {previousPrice}
                        </span>
                    ) : null}
                </div>
            );
        },
    },
    {
        key: "brand",
        label: t("compare.attributes.brand", "Brand"),
        render: (item) => {
            const brand = resolveDisplayValue(item.brand);
            return brand ? (
                <span className="text-sm text-gray-900">{brand}</span>
            ) : (
                <span className="text-sm text-gray-400">N/A</span>
            );
        },
    },
    {
        key: "seller",
        label: t("compare.attributes.seller", "Seller"),
        render: (item) => {
            const seller = resolveDisplayValue(item.seller);
            return seller ? (
                <span className="text-sm text-gray-900">{seller}</span>
            ) : (
                <span className="text-sm text-gray-400">N/A</span>
            );
        },
    },
    {
        key: "stock",
        label: t("compare.attributes.stock", "Stock status"),
        render: (item) => {
            const { label, isAvailable, isOutOfStock, isLimited } = resolveStockStatus(
                item.stock,
                t
            );
            if (!label) {
                return <span className="text-sm text-gray-400">-</span>;
            }

            const colorClass = isOutOfStock
                ? "text-[#DB1A21]"
                : isLimited
                  ? "text-primary"
                  : isAvailable
                    ? "text-[#389E0D]"
                    : "text-gray-900";

            return <span className={`text-sm font-medium ${colorClass}`}>{label}</span>;
        },
    },
];

export default function CompareIndex() {
    const { t } = useI18n();
    const { items, removeItem } = useCompare();
    const [pendingRemoveKey, setPendingRemoveKey] = useState(null);
    const hasItems = items.length > 0;
    const breadcrumbs = [
        { label: t("navigation.home", "Home"), href: "/" },
        { label: t("navigation.compare", "Compare") },
    ];
    const attributeRows = useMemo(() => createAttributeRows(t), [t]);

    const confirmTitle = t(
        "compare.confirmRemove.title",
        "Are you sure you want to remove this item from your compare list?"
    );
    const confirmDescription = t(
        "compare.confirmRemove.description",
        "This item will be removed from your compare list. Continue?"
    );
    const confirmCancelLabel = t("common.cancel", "Cancel");
    const confirmRemoveLabel = t("compare.actions.delete", "Delete");

    const handleRequestRemove = (key) => setPendingRemoveKey(key);
    const handleCancelRemove = () => setPendingRemoveKey(null);
    const handleConfirmRemove = () => {
        if (!pendingRemoveKey) return;
        removeItem(pendingRemoveKey);
        setPendingRemoveKey(null);
    };

    return (
        <>
            <Head title={t("compare.headTitle", "Compare Products")} />
            <StorefrontLayout
                title={t("compare.title", "Compare")}
                breadcrumbs={breadcrumbs}
                showMobileFooterNav
            >
                <div>
                    <section className="mx-auto w-full min-h-[625px] max-w-[1320px] px-4 lg:py-10 sm:px-6 lg:px-8 bg-white">
                        {hasItems ? (
                            <div className="overflow-x-auto">
                                <table className="min-w-full table-fixed divide-y divide-gray-200 rounded-3xl bg-white shadow-sm border border-gray-100">
                                    <thead>
                                        <tr className="divide-x divide-gray-100">
                                            <th
                                                className="px-4 py-4 text-left text-sm font-semibold text-gray-700 sm:px-6"
                                                style={{ width: `${100 / (items.length + 1)}%` }}
                                            ></th>
                                            {items.map((item) => (
                                                <th
                                                    key={`summary-${item.key}`}
                                                    className="align-top px-4 py-6 text-left text-sm font-semibold text-gray-900 sm:px-6"
                                                    style={{
                                                        width: `${100 / (items.length + 1)}%`,
                                                        minWidth: 220,
                                                    }}
                                                >
                                                    <CompareProductColumn
                                                        item={item}
                                                        removeLabel={t(
                                                            "compare.actions.remove",
                                                            "Remove"
                                                        )}
                                                        onRemove={() =>
                                                            handleRequestRemove(item.key)
                                                        }
                                                    />
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {attributeRows.map((row, rowIndex) => {
                                            const backgroundClass =
                                                rowIndex % 2 === 0 ? "bg-white" : "bg-[#F8F8F8]";
                                            return (
                                                <tr
                                                    key={row.key}
                                                    className={`${backgroundClass} divide-x divide-gray-100`}
                                                >
                                                    <th className="whitespace-nowrap px-4 py-4 text-left text-xs lg:text-sm font-medium text-gray-700 sm:px-6">
                                                        {row.label}:
                                                    </th>
                                                    {items.map((item) => (
                                                        <td
                                                            key={`${item.key}-${row.key}`}
                                                            className="px-4 py-4 text-sm text-gray-700 sm:px-6"
                                                        >
                                                            {row.render ? (
                                                                row.render(item)
                                                            ) : (
                                                                <span className="text-sm text-gray-400">
                                                                    N/A
                                                                </span>
                                                            )}
                                                        </td>
                                                    ))}
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="flex h-[480px] flex-col items-center justify-center gap-4 text-center">
                                <img
                                    src={EmptyCompareIllustration}
                                    alt={t("compare.empty.title", "Your compare list is empty.")}
                                    className="h-40 w-auto"
                                />
                                <p className="text-sm text-[#8C8C8C]">
                                    {t("compare.empty.title", "Your compare list is empty.")}
                                </p>
                                <button
                                    type="button"
                                    onClick={() => router.visit("/")}
                                    className="mt-[60px] inline-flex items-center justify-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                                >
                                    <span
                                        className="inline-block h-5 w-5 bg-current"
                                        style={{
                                            ...maskStyles,
                                            maskImage: `url(${homeIcon})`,
                                            WebkitMaskImage: `url(${homeIcon})`,
                                        }}
                                        aria-hidden="true"
                                    />
                                    {t("cart.backToHome", "Back to Home")}
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            </StorefrontLayout>

            <ConfirmationDialog
                open={Boolean(pendingRemoveKey)}
                title={confirmTitle}
                description={confirmDescription}
                cancelLabel={confirmCancelLabel}
                confirmLabel={confirmRemoveLabel}
                onCancel={handleCancelRemove}
                onConfirm={handleConfirmRemove}
                onClose={handleCancelRemove}
            />
        </>
    );
}

function CompareProductColumn({ item, onRemove, removeLabel }) {
    const { t } = useI18n();
    const { addItem } = useCartModal();
    const productPayload = useMemo(
        () => ({
            id: item.productId ?? item.id ?? null,
            variantId: item.variantId ?? null,
            name: item.name,
            image: item.image,
            price_display: item.price_display,
            old_price_display: item.old_price_display,
        }),
        [item]
    );
    const { isWishlisted, handleToggleWishlist } = useProductWishlist(productPayload);
    const stockStatus = resolveStockStatus(item.stock, t);
    const isOutOfStock = stockStatus.isOutOfStock === true;
    const canAddToCart = Boolean(productPayload.id || productPayload.variantId);

    const handleAddToCart = () => {
        if (!canAddToCart || isOutOfStock) {
            return;
        }

        addItem(productPayload, { quantity: 1 });
    };

    return (
        <div className="flex h-full flex-col items-center text-center">
            <button
                type="button"
                onClick={onRemove}
                className="group flex flex-col items-center justify-center text-base font-normal text-gray-400 transition hover:text-primary pb-4"
            >
                <span
                    className="mb-1 inline-block h-6 w-6 bg-gray-400 transition group-hover:bg-primary"
                    style={{
                        ...maskStyles,
                        maskImage: `url(${CloseButton})`,
                        WebkitMaskImage: `url(${CloseButton})`,
                    }}
                    aria-hidden="true"
                />
                <span className="hidden lg:block">{removeLabel}</span>
            </button>

            <div className="flex w-full flex-1 flex-col items-center gap-4">
                <Link
                    href={item.url ?? "#"}
                    className="relative flex h-[150px] w-[150px] items-center justify-center overflow-hidden rounded-2xl bg-gray-50"
                >
                    <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-cover"
                    />
                </Link>
                <Link
                    href={item.url ?? "#"}
                    className="line-clamp-2 min-h-[48px] font-medium text-xs lg:text-base text-gray-900 transition hover:text-primary mb-4"
                >
                    {item.name}
                </Link>
                <div className="mt-auto flex w-full flex-col items-center gap-3 lg:flex-row">
                    <button
                        type="button"
                        onClick={handleAddToCart}
                        disabled={!canAddToCart || isOutOfStock}
                        className="inline-flex min-w-[220px] flex-1 items-center justify-center gap-2 rounded-full bg-primary px-5 py-2 lg:py-4 text-[12px] lg:text-[16px] font-semibold text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:bg-[#E6E6E6] disabled:text-white"
                    >
                        <img src={cartPlus} className="h-4 w-4 lg:h-5 lg:w-5" />
                        {t("product.addToCart", "Add To Cart")}
                    </button>
                    <AddToWishlistSoftButton
                        isWishlisted={isWishlisted}
                        onToggle={handleToggleWishlist}
                        className="hidden h-10 w-10 lg:inline-flex"
                    />
                </div>
            </div>
        </div>
    );
}
