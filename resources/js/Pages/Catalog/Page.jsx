import { useEffect, useState } from "react";
import DesktopFilters from "@/Pages/Products/Catalog/DesktopFilters";
import ProductsGrid from "@/Pages/Products/Catalog/ProductsGrid";
import SortDropdown from "@/Pages/Products/Catalog/components/SortDropdown";
import ActiveFilters from "@/Pages/Products/Catalog/components/ActiveFilters";
import CatalogMeta from "@/Pages/Products/Catalog/CatalogMeta";
import { useI18n } from "@/Contexts/I18nContext";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import useCatalogPageData from "./hooks/useCatalogPageData";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import SortIcon from "@/assets/icons/sort.svg";
import FilterIcon from "@/assets/icons/filter.svg";
import MobileFiltersDialog from "@/Pages/Products/Catalog/MobileFiltersDialog";

const CatalogPage = () => {
    const { t } = useI18n();
    const { auth, products, filters, category, meta, breadcrumbs, pageType } = useCatalogPageData();
    const hydrateFilters = useCatalogFiltersStore((s) => s.hydrateFromServer);
    const clearFilters = useCatalogFiltersStore((s) => s.clearAll);
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    useEffect(() => {
        return () => {
            clearFilters();
        };
    }, [clearFilters]);

    useEffect(() => {
        if (!filters) {
            return;
        }

        hydrateFilters(filters);
    }, [filters, hydrateFilters]);

    const title = category?.name ?? t("catalog.defaultTitle", "Products");
    const showCategoryHeading = Boolean(category?.id);
    const resultCount = Number(products?.meta?.total ?? products?.length ?? 0);
    const renderResultsLabel = () => (
        <span>
            <span className="font-medium text-[#1A1A1A] text-[14px] lg:text-[16px]">
                {resultCount}
            </span>{" "}
            <span className="text-[#666666] text-[16px]">
                {t("catalog.resultsFound", "Results Found")}
            </span>
        </span>
    );

    return (
        <>
            <CatalogMeta title={meta.title} description={meta.description} image={meta.image} />

            <StorefrontLayout
                title={title}
                breadcrumbs={breadcrumbs}
                headerProps={{ user: auth?.user }}
            >
                <main className="mx-auto max-w-[1320px] bg-white pb-[28px] lg:py-10 px-4">
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-12 lg:flex-row">
                            <DesktopFilters filters={filters} pageType={pageType} />

                            <section className="flex-1 space-y-6">
                                {showCategoryHeading && (
                                    <h2 className="hidden text-gray-900 font-semibold text-[20px] lg:block">
                                        {category?.name}
                                    </h2>
                                )}
                                <div className="mb-[24px] space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div className="flex min-w-[240px] flex-1 items-center gap-[10px] text-sm text-gray-500">
                                            <span className="inline-flex items-center text-[#808080]">
                                                <img
                                                    src={SortIcon}
                                                    alt="sort-by"
                                                    className="w-5 h-5"
                                                />
                                            </span>
                                            <span>{t("catalog.sortBy", "Sort by:")}</span>

                                            <SortDropdown />
                                        </div>

                                        <div className="hidden items-center gap-3 lg:flex">
                                            {renderResultsLabel()}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-3 lg:hidden">
                                        <button
                                            type="button"
                                            onClick={() => setIsMobileFiltersOpen(true)}
                                            className="flex h-[36px] items-center justify-center gap-2 rounded-full bg-[#DB1A21] px-[18px] py-[10px] text-xs font-semibold text-white shadow-sm transition hover:bg-rose-500"
                                        >
                                            <img
                                                src={FilterIcon}
                                                alt="filter"
                                                className="h-[11px] w-[13px]"
                                            />
                                            {t("catalog.filterAction", "Filter")}
                                        </button>
                                        {renderResultsLabel()}
                                    </div>
                                </div>

                                <div className="mb-6">
                                    <ActiveFilters filters={filters} />
                                </div>

                                <ProductsGrid products={products} />
                            </section>
                        </div>
                    </div>
                </main>
                <MobileFiltersDialog
                    filters={filters}
                    isOpen={isMobileFiltersOpen}
                    onClose={() => setIsMobileFiltersOpen(false)}
                    showBanner
                    pageType={pageType}
                />
            </StorefrontLayout>
        </>
    );
};

export default CatalogPage;
