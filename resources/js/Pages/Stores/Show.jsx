import { useEffect, useState } from "react";
import { Head } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import DesktopFilters from "@/Pages/Products/Catalog/DesktopFilters";
import ProductsGrid from "@/Pages/Products/Catalog/ProductsGrid";
import SortDropdown from "@/Pages/Products/Catalog/components/SortDropdown";
import ActiveFilters from "@/Pages/Products/Catalog/components/ActiveFilters";
import MobileFiltersDialog from "@/Pages/Products/Catalog/MobileFiltersDialog";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import phoneIcon from "@/assets/icons/phone-store.svg";
import emailIcon from "@/assets/icons/mail-store.svg";
import addressIcon from "@/assets/icons/address-store.svg";
import ProductStars from "@/Components/Products/Show/ProductStars";
import SortIcon from "@/assets/icons/sort.svg";
import FilterIcon from "@/assets/icons/filter.svg";
import bgDetailStore from "@/assets/images/bg-detail-store.jpg";

const StoreTabs = ({ activeTab, onChange, t }) => {
    const tabs = [
        { id: "products", label: t("stores.detail.productsTab", "Products list") },
        { id: "about", label: t("stores.detail.aboutTab", "About the store") },
    ];

    return (
        <div className="mt-4 flex items-center gap-6 rounded-lg border border-[#F0F0F0] bg-white px-5 py-4 text-sm font-medium text-gray-500 shadow-sm">
            {tabs.map((tab) => {
                const isActive = tab.id === activeTab;
                return (
                    <button
                        key={tab.id}
                        type="button"
                        onClick={() => onChange(tab.id)}
                        className={`relative pb-2 transition ${
                            isActive
                                ? "text-primary after:absolute after:inset-x-0 after:-bottom-[7px] after:h-[3px] after:rounded-full after:bg-[#D71E28]"
                                : "text-gray-500"
                        }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};

const Hero = ({ seller }) => {
    const { t } = useI18n();
    const ratingValue = Number(seller?.rating ?? 0);
    const reviewCount = Number(seller?.reviews_count ?? 0);
    const formattedReviewCount = new Intl.NumberFormat("en-US").format(reviewCount);
    const reviewCountLabel = t("stores.detail.reviewCountLabel", {
        fallback: "({{count}} reviews)",
        values: { count: formattedReviewCount },
    });
    const sellerName = seller?.name ?? seller?.shop_name ?? seller?.contact_name ?? "Store";
    const RatingSummary = () => (
        <div className="flex items-center gap-2 text-sm text-white/90">
            <ProductStars rating={ratingValue} />
            <span className="text-white text-xs lg:text-sm">{ratingValue}</span>
            <span className="text-white text-xs lg:text-sm">{reviewCountLabel}</span>
        </div>
    );

    return (
        <div
            className="relative overflow-hidden text-white shadow-lg bg-cover bg-center w-full h-auto"
            style={{ backgroundImage: `url(${bgDetailStore})` }}
        >
            <div className="max-w-[1320px] relative flex flex-col gap-4 px-4 py-[30px] lg:px-10 lg:py-10 mx-auto">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div className="relative flex flex-col gap-3 lg:flex-row lg:gap-4 lg:items-start">
                        <div className="absolute right-3 top-0 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-white shadow-md lg:static lg:h-[72px] lg:w-[72px]">
                            {seller?.image ? (
                                <img
                                    src={seller.image}
                                    alt={sellerName}
                                    className="h-full w-full rounded-full object-cover"
                                />
                            ) : (
                                <span className="text-lg font-semibold text-[#DB1A21]">
                                    {sellerName?.charAt(0) ?? "S"}
                                </span>
                            )}
                        </div>
                        <div className="space-y-3 pr-4 lg:pr-0">
                            <div className="space-y-1 pr-20 lg:pr-0">
                                <h1 className="text-base lg:text-[20px] font-semibold leading-tight">
                                    {sellerName}
                                </h1>
                                <div className="lg:hidden">
                                    <RatingSummary />
                                </div>
                            </div>

                            <div className="flex flex-col lg:flex-row items-start lg:items-center gap-[14px] lg:gap-4 text-sm text-white font-medium">
                                {seller?.phone && (
                                    <span className="inline-flex items-center gap-2 text-xs lg:text-sm">
                                        <img
                                            src={phoneIcon}
                                            className="h-5 w-5 brightness-0 invert"
                                        />
                                        <span>{seller.phone}</span>
                                    </span>
                                )}

                                {seller?.email && (
                                    <span className="inline-flex items-center gap-2 text-xs lg:text-sm">
                                        <img
                                            src={emailIcon}
                                            className="h-5 w-5 brightness-0 invert"
                                        />
                                        <span>{seller.email}</span>
                                    </span>
                                )}
                            </div>
                            {seller?.address ? (
                                <div className="inline-flex items-center gap-2 text-xs lg:text-sm">
                                    <img
                                        src={addressIcon}
                                        className="h-5 w-5 brightness-0 invert"
                                    />
                                    <span>{seller.address}</span>
                                </div>
                            ) : null}
                        </div>
                    </div>
                    <div className="hidden lg:flex shrink-0 items-start pt-1">
                        <RatingSummary />
                    </div>
                </div>
                <p className="w-full fon-medium text-sm leading-relaxed text-white lg:pl-[88px] lg:max-w-none">
                    {seller?.description ?? "No description available."}
                </p>
            </div>
        </div>
    );
};

const AboutStore = ({ seller }) => {
    const contentHtml = seller?.content;
    const fallbackCopy =
        seller?.description ?? "No additional information about the store is available.";

    return (
        <article>
            {contentHtml ? (
                <div
                    className="space-y-4 text-sm"
                    dangerouslySetInnerHTML={{ __html: contentHtml }}
                />
            ) : (
                <p className="text-sm">{fallbackCopy}</p>
            )}
        </article>
    );
};

export default function StoreShow({ seller, products, filters, meta, breadcrumbs }) {
    const { t } = useI18n();
    const hydrateFilters = useCatalogFiltersStore((s) => s.hydrateFromServer);
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
    const openMobileFilters = () => setIsMobileFiltersOpen(true);
    const closeMobileFilters = () => setIsMobileFiltersOpen(false);
    const resolvedFilters = filters;
    const resolvedProducts =
        products && (products.data || Array.isArray(products))
            ? products
            : { data: [], meta: { total: 0 } };

    const resolvedSeller = seller && Object.keys(seller).length ? seller : {};
    const storeDetailsTitle = t("stores.detail.title", "Store details");
    const fallbackBreadcrumbs = [
        { label: t("common.home", "Home"), href: "/" },
        { label: t("common.store", "Store"), href: "/seller" },
        { label: storeDetailsTitle },
    ];
    const resolvedBreadcrumbs =
        Array.isArray(breadcrumbs) && breadcrumbs.length ? breadcrumbs : fallbackBreadcrumbs;
    const localizedBreadcrumbs = resolvedBreadcrumbs.map((item) => {
        if (!item || typeof item !== "object") {
            return item;
        }

        const label = typeof item.label === "string" ? item.label.trim() : "";

        if (!label) {
            return item;
        }

        const labelMap = {
            Home: t("common.home", "Home"),
            Store: t("common.store", "Store"),
            "Store details": storeDetailsTitle,
        };

        if (!Object.prototype.hasOwnProperty.call(labelMap, label)) {
            return item;
        }

        return { ...item, label: labelMap[label] };
    });
    const [activeTab, setActiveTab] = useState("products");

    useEffect(() => {
        hydrateFilters(resolvedFilters);
    }, [hydrateFilters, resolvedFilters]);

    const resultCount = Number(resolvedProducts?.meta?.total ?? resolvedProducts.length ?? 0);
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
            <Head title={meta?.title ?? `${resolvedSeller.name} | ${storeDetailsTitle}`} />
            <StorefrontLayout
                title={storeDetailsTitle}
                breadcrumbs={localizedBreadcrumbs}
                headerProps={{ user: null }}
            >
                <Hero seller={resolvedSeller} />
                <main className="mx-auto max-w-[1320px] lg:py-10 px-6 pb-10">
                    <section className="mb-8">
                        <StoreTabs activeTab={activeTab} onChange={setActiveTab} t={t} />
                    </section>

                    {activeTab === "products" ? (
                        <div className="flex flex-col gap-5 bg-white">
                            <div className="flex flex-col gap-12 lg:flex-row">
                                <DesktopFilters filters={resolvedFilters} showBanner={false} />

                                <section className="flex-1 space-y-6">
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
                                                onClick={openMobileFilters}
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
                                        <ActiveFilters filters={resolvedFilters} />
                                    </div>

                                    <ProductsGrid products={resolvedProducts} />
                                </section>
                            </div>
                        </div>
                    ) : (
                        <AboutStore seller={resolvedSeller} />
                    )}
                </main>
                <MobileFiltersDialog
                    filters={resolvedFilters}
                    isOpen={isMobileFiltersOpen}
                    onClose={closeMobileFilters}
                    showBanner={false}
                />
            </StorefrontLayout>
        </>
    );
}
