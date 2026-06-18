import { useMemo, useCallback } from "react";
import ViewAllButton from "./ui/ViewAllButton";
import { useI18n } from "@/Contexts/I18nContext";
import { router } from "@inertiajs/react";
import ProductsGrid from "@/Pages/Products/Catalog/ProductsGrid";

export default function FeaturedProducts({
    products = [],
    title,
    showViewAll = true,
    viewAllLabel,
    onViewAll,
    sectionClassName = "",
    className = "",
    alignCenter = false,
    maxItems,
}) {
    const { t } = useI18n();
    const resolvedTitle = title ?? t("featuredProducts.title", "Featured Products");
    const resolvedViewAllLabel = viewAllLabel ?? t("featuredProducts.viewAll", "View All");
    const featuredHref =
        typeof route === "function" ? route("products.featured") : "/products/featured";

    const handleViewAllClick = useCallback(() => {
        if (typeof onViewAll === "function") {
            onViewAll();
            return;
        }

        if (featuredHref) {
            router.visit(featuredHref);
        }
    }, [featuredHref, onViewAll]);
    const normalizedProducts = useMemo(() => {
        if (!Array.isArray(products) || products.length === 0) {
            return [];
        }

        return products;
    }, [products]);

    const headingWrapperClass = alignCenter
        ? "flex flex-col items-center gap-3 text-center"
        : "flex flex-wrap items-center justify-between gap-5";

    const items =
        typeof maxItems === "number" && maxItems > 0
            ? normalizedProducts.slice(0, maxItems)
            : normalizedProducts;

    return (
        <section className={`lg:py-14 ${sectionClassName}`}>
            <div className={`mx-auto max-w-[1320px] ${className}`}>
                <div className={headingWrapperClass}>
                    <div className={alignCenter ? "max-w-2xl" : ""}>
                        <h2 className="text-[18px] lg:text-[32px] font-semibold text-gray-900">
                            {resolvedTitle}
                        </h2>
                    </div>
                    {showViewAll ? (
                        <ViewAllButton label={resolvedViewAllLabel} onClick={handleViewAllClick} />
                    ) : null}
                </div>
                {alignCenter ? (
                    <div className="mt-[10px] flex items-center justify-center gap-1 lg:mt-3">
                        <span className="h-1 w-3 bg-rose-200"></span>
                        <span className="h-1 w-10 bg-rose-500"></span>
                        <span className="h-1 w-3 bg-rose-200"></span>
                    </div>
                ) : null}

                <div className="mt-10">
                    <ProductsGrid products={items} />
                </div>
            </div>
        </section>
    );
}
