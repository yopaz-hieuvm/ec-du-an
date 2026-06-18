import { useEffect, useState } from "react";

import StorefrontLayout from "@/Layouts/StorefrontLayout";
import DesktopFilters from "./Catalog/DesktopFilters";
import ProductsGrid from "./Catalog/ProductsGrid";
import CatalogMeta from "./Catalog/CatalogMeta";
import SortDropdown from "./Catalog/components/SortDropdown";
import { useI18n } from "@/Contexts/I18nContext";
import MobileFiltersDialog from "./Catalog/MobileFiltersDialog";
import FilterIcon from "@/assets/icons/filter.svg";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";

export default function Catalog({ auth, products, meta, category, filters }) {
    const { t } = useI18n();
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
    const openMobileFilters = () => setIsMobileFiltersOpen(true);
    const closeMobileFilters = () => setIsMobileFiltersOpen(false);
    const clearFilters = useCatalogFiltersStore((s) => s.clearAll);

    useEffect(() => {
        return () => {
            clearFilters();
        };
    }, [clearFilters]);

    // /** ---------------------------------------
    //  * Metadata
    //  * ------------------------------------- */
    const pageTitle = meta?.title ?? category?.name ?? "";
    const pageDescription = meta?.description ?? category?.description ?? "";
    const pageImage = meta?.image ?? category?.image ?? "";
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
            <CatalogMeta title={pageTitle} description={pageDescription} image={pageImage} />

            <StorefrontLayout
                title={category?.name ?? "Products"}
                headerProps={{ user: auth?.user }}
            >
                <main className="mx-auto max-w-[1320px] py-10 px-4">
                    <div className="flex flex-col gap-5">
                        <div className="flex flex-col gap-12 lg:flex-row">
                            {/* Desktop Sidebar */}
                            <DesktopFilters filters={filters} />

                            {/* Main Section */}
                            <section className="flex-1 space-y-6">
                                {/* Top Controls */}
                                <div className="mb-[24px] space-y-4">
                                    <div className="flex flex-wrap items-center justify-between gap-4">
                                        <div className="flex min-w-[240px] flex-1 items-center gap-[10px] text-sm text-gray-500">
                                            <span className="inline-flex items-center text-[#808080]">
                                                {/* <img src={Sort} alt="sort-by" className="w-5 h-5" /> */}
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
                                            onClick={openMobileFilters}
                                            className="flex h-[36px] items-center justify-center gap-2 rounded-full bg-[#DB1A21] px-[18px] py-[10px] text-xss font-semibold text-white shadow-sm transition hover:bg-rose-500"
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

                                {/* Product Grid */}
                                <ProductsGrid products={products} />
                            </section>
                        </div>
                    </div>
                </main>
                <MobileFiltersDialog
                    filters={filters}
                    isOpen={isMobileFiltersOpen}
                    onClose={closeMobileFilters}
                    showBanner
                />
            </StorefrontLayout>
        </>
    );
}
