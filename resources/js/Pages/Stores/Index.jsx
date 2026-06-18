import { useMemo, useState } from "react";
import { Head, Link, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import addressIcon from "@/assets/icons/address-store.svg";
import phoneIcon from "@/assets/icons/phone-store.svg";
import emailIcon from "@/assets/icons/mail-store.svg";
import storeIcon from "@/assets/icons/visit-store.svg";
import ProductStars from "@/Components/Products/Show/ProductStars";
// import ChevronLeft from "@/assets/icons/chevron-left.svg";
// import ChevronRight from "@/assets/icons/chevron-right.svg";
import { useI18n } from "@/Contexts/I18nContext";

const resolveStoreHref = (sellerId) => {
    if (!sellerId) {
        return null;
    }

    if (typeof route === "function") {
        try {
            return route("stores.show", sellerId);
        } catch {
            return `/seller/${sellerId}`;
        }
    }

    return `/seller/${sellerId}`;
};

const normalizeNumber = (value, fallback = 0) => {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
};

export default function StoresIndex({ sellers, filters = {}, meta = {} }) {
    const { t } = useI18n();
    const sellerItems = sellers?.data ?? [];
    const paginationMeta = sellers?.meta ?? {};
    // const paginationLinks = paginationMeta.links ?? [];
    const hasSellerResults = sellerItems.length > 0;
    const showingFrom = normalizeNumber(paginationMeta.from, hasSellerResults ? 1 : 0);
    const showingTo = normalizeNumber(paginationMeta.to, hasSellerResults ? sellerItems.length : 0);
    const totalStores = normalizeNumber(
        paginationMeta.total,
        hasSellerResults ? sellerItems.length : 0
    );
    const showingLabel = t("stores.list.showingLabel", {
        from: showingFrom,
        to: showingTo,
        total: totalStores,
    });
    const pageTitle = meta?.title ?? t("stores.meta.title");
    const pageDescription = meta?.description ?? t("stores.meta.description");
    const pageImage = meta?.image ?? "https://placehold.co/600x600?text=Stores";
    const storesHref = useMemo(() => {
        if (typeof route === "function") {
            try {
                return route("stores.index");
            } catch {
                return "/seller";
            }
        }

        return "/seller";
    }, []);
    const defaultSellerName = t("stores.list.defaultSellerName");
    const defaultAddress = t("stores.list.defaultAddress");
    const visitStoreLabel = t("stores.list.visitStore");
    const emptyStateTitle = t("stores.list.emptyTitle");
    const emptyStateDescription = t("stores.list.emptyDescription");
    const clearSearchLabel = t("stores.list.clearSearch");
    const searchPlaceholder = t("stores.list.searchPlaceholder");
    const searchAriaLabel = t("stores.list.searchAria");
    const [searchTerm, setSearchTerm] = useState(filters?.search ?? "");

    const handleSubmit = (event) => {
        event.preventDefault();
        const payload = {};
        const trimmedSearch = searchTerm.trim();

        if (trimmedSearch.length > 0) {
            payload.search = trimmedSearch;
        }

        if (filters?.status) {
            payload.status = filters.status;
        }

        router.get(storesHref, payload, {
            preserveState: true,
            replace: true,
        });
    };

    const handleClearFilters = () => {
        setSearchTerm("");
        const payload = {};

        if (filters?.status) {
            payload.status = filters.status;
        }

        router.get(storesHref, payload, {
            preserveState: false,
            replace: true,
        });
    };

    const handleKeywordChange = (value = "") => {
        setSearchTerm(value);
    };

    return (
        <>
            <Head title={pageTitle}>
                <meta name="description" content={pageDescription} />
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={pageDescription} />
                <meta property="og:type" content="website" />
                <meta property="og:image" content={pageImage} />
            </Head>
            <StorefrontLayout
                title={t("stores.list.heading")}
                breadcrumbs={[
                    { label: t("navigation.home"), href: "/" },
                    { label: t("navigation.stores") },
                ]}
            >
                <section className="mx-auto w-full max-w-[1320px] px-4 pt-3 pb-10 sm:px-6 lg:px-8 bg-white">
                    <div className="grid grid-cols-1 gap-4 lg:gap-[30px] md:grid-cols-2 xl:grid-cols-3 items-center">
                        <form onSubmit={handleSubmit} className="w-full">
                            <div className="relative">
                                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                                    <svg
                                        width="20"
                                        height="20"
                                        viewBox="0 0 20 20"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                    >
                                        <path
                                            d="M8.75 16.75C13.1683 16.75 16.75 13.1683 16.75 8.75C16.75 4.33172 13.1683 0.75 8.75 0.75C4.33172 0.75 0.75 4.33172 0.75 8.75C0.75 13.1683 4.33172 16.75 8.75 16.75Z"
                                            stroke="#B3B3B3"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                        <path
                                            d="M18.7484 18.7484L14.3984 14.3984"
                                            stroke="#B3B3B3"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                </div>
                                <input
                                    type="text"
                                    inputMode="search"
                                    value={searchTerm}
                                    onChange={(event) => handleKeywordChange(event.target.value)}
                                    placeholder={searchPlaceholder}
                                    className="w-full lg:h-12 rounded-[6px] border border-[#E6E6E6] bg-white pl-12 pr-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                                    aria-label={searchAriaLabel}
                                />
                                {searchTerm ? (
                                    <button
                                        type="button"
                                        onClick={handleClearFilters}
                                        className="absolute inset-y-0 right-3 flex items-center text-gray-400 hover:text-gray-600"
                                        aria-label={clearSearchLabel}
                                    >
                                        &times;
                                    </button>
                                ) : null}
                            </div>
                            <button type="submit" className="sr-only">
                                {t("catalog.filters.filterAction", "Filter")}
                            </button>
                        </form>
                        <div></div>
                        <div className="hidden lg:flex justify-end text-gray-500 text-[16px]">
                            {showingLabel}
                        </div>
                    </div>

                    {sellerItems.length > 0 ? (
                        <>
                            <div className="lg:mt-8 grid grid-cols-1 gap-4 lg:gap-[30px] md:grid-cols-2 xl:grid-cols-3">
                                {sellerItems.map((seller) => {
                                    const displayName =
                                        seller?.shop_name ?? seller?.name ?? defaultSellerName;
                                    const ratingValue = Number(seller?.rating ?? 0);
                                    const reviewCount = seller?.reviews_count ?? 0;
                                    const address = seller?.address ?? defaultAddress;
                                    const avatarUrl = seller?.image ?? null;
                                    const storeHref = resolveStoreHref(seller?.id);

                                    return (
                                        <article
                                            key={seller?.id}
                                            className="relative flex h-full flex-col overflow-hidden rounded-[8px] border border-[#E8E8E8] bg-white p-5 shadow-[0_12px_32px_rgba(0,0,0,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_40px_rgba(0,0,0,0.08)]"
                                        >
                                            <div className="flex flex-1 gap-3 mb-[11px]">
                                                <div className="flex-1">
                                                    <h2 className="text-[16px] lg:text-lg font-medium text-gray-900">
                                                        {displayName}
                                                    </h2>
                                                    <div className="mt-1 flex items-center gap-2 text-sm text-gray-600">
                                                        <ProductStars
                                                            rating={ratingValue}
                                                            size="sm"
                                                        />
                                                        <span className="text-gray-700">
                                                            ({reviewCount})
                                                        </span>
                                                    </div>
                                                    <ul className="mt-3 space-y-2 text-sm text-gray-700">
                                                        <li className="flex items-start gap-3">
                                                            <img
                                                                src={addressIcon}
                                                                alt=""
                                                                aria-hidden="true"
                                                                className="mt-0.5 h-4 w-4 opacity-70"
                                                            />
                                                            <span className="leading-relaxed text-gray-500 line-clamp-1 text-xs lg:text-sm">
                                                                {address}
                                                            </span>
                                                        </li>
                                                        {seller?.phone ? (
                                                            <li className="flex items-center gap-3 text-gray-500">
                                                                <img
                                                                    src={phoneIcon}
                                                                    alt=""
                                                                    aria-hidden="true"
                                                                    className="h-4 w-4 opacity-70"
                                                                />
                                                                <span className="leading-relaxed text-gray-500 line-clamp-1 text-xs lg:text-sm">
                                                                    {seller.phone}
                                                                </span>
                                                            </li>
                                                        ) : null}
                                                        {seller?.email ? (
                                                            <li className="flex items-center gap-3 text-gray-500">
                                                                <img
                                                                    src={emailIcon}
                                                                    alt=""
                                                                    aria-hidden="true"
                                                                    className="h-4 w-4 opacity-70"
                                                                />
                                                                <span className="leading-relaxed text-gray-500 line-clamp-1 text-xs lg:text-sm">
                                                                    {seller.email}
                                                                </span>
                                                            </li>
                                                        ) : null}
                                                    </ul>
                                                </div>
                                            </div>

                                            <div className="mt-auto relative -mx-5 flex items-center justify-between border-t border-[#EFEFEF] px-5 pt-4 pr-24">
                                                {storeHref ? (
                                                    <Link
                                                        href={storeHref}
                                                        className="inline-flex items-center gap-2 rounded-full border border-primary px-4 py-2 lg:text-sm text-xs font-medium text-[#DB1A21] transition hover:bg-[#FFF1F0] hover:border-[#FFF1F0]"
                                                    >
                                                        <img
                                                            src={storeIcon}
                                                            alt=""
                                                            aria-hidden="true"
                                                            className="h-4 w-4"
                                                        />
                                                        {visitStoreLabel}
                                                    </Link>
                                                ) : (
                                                    <span className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-400">
                                                        {visitStoreLabel}
                                                    </span>
                                                )}
                                                <div className="pointer-events-none absolute right-5 top-0 flex h-[52px] w-[52px] lg:h-[80px] lg:w-[80px] -translate-y-1/2 overflow-hidden rounded-full border border-[#F0F0F0] bg-[#FFF9F9] shadow-[0_8px_20px_rgba(0,0,0,0.05)]">
                                                    {avatarUrl ? (
                                                        <img
                                                            src={avatarUrl}
                                                            alt={displayName}
                                                            className="h-full w-full rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="sr-only">
                                                            {displayName}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </article>
                                    );
                                })}
                            </div>

                            {/* {paginationLinks.length > 0 && (
                                <nav
                                    className="mt-10 flex items-center justify-center gap-2"
                                    aria-label="Stores pagination"
                                >
                                    {paginationLinks.map((link, index) => {
                                        const labelText = sanitizePaginationLabel(link.label);
                                        const lowerLabel = labelText.toLowerCase();
                                        const isPrevious =
                                            index === 0 || lowerLabel.includes("previous");
                                        const isNext =
                                            index === paginationLinks.length - 1 ||
                                            lowerLabel.includes("next");
                                        const isEllipsis = labelText === "…" || labelText === "...";
                                        const isActive = link.active;
                                        const isDisabled = !link.url;

                                        if (isPrevious || isNext) {
                                            const arrowDirection = isNext ? "right" : "left";
                                            const arrowClasses = [
                                                "flex h-[36px] w-[36px] items-center justify-center rounded-full border text-gray-500 transition",
                                                isDisabled
                                                    ? "border-transparent bg-gray-100 text-gray-400 cursor-not-allowed"
                                                    : "border-gray-200 bg-white hover:border-[#DB1A21] hover:text-[#DB1A21]",
                                            ].join(" ");
                                            const arrowIcon =
                                                arrowDirection === "left" ? (
                                                    <img
                                                        src={ChevronLeft}
                                                        alt="Previous"
                                                        className={
                                                            isDisabled
                                                                ? "invert-[70%] brightness-[90%]"
                                                                : "invert-[0%] brightness-[0%]"
                                                        }
                                                    />
                                                ) : (
                                                    <img
                                                        src={ChevronRight}
                                                        alt="Next"
                                                        className={
                                                            isDisabled
                                                                ? "invert-[70%] brightness-[90%]"
                                                                : "invert-[0%] brightness-[0%]"
                                                        }
                                                    />
                                                );

                                            if (isDisabled) {
                                                return (
                                                    <span
                                                        key={`${labelText}-${index}`}
                                                        className={arrowClasses}
                                                        aria-disabled="true"
                                                    >
                                                        {arrowIcon}
                                                    </span>
                                                );
                                            }

                                            return (
                                                <Link
                                                    key={`${labelText}-${index}`}
                                                    href={link.url}
                                                    preserveScroll
                                                    preserveState
                                                    className={arrowClasses}
                                                    aria-label={
                                                        isNext ? "Next page" : "Previous page"
                                                    }
                                                >
                                                    {arrowIcon}
                                                </Link>
                                            );
                                        }

                                        if (isEllipsis) {
                                            return (
                                                <span
                                                    key={`${labelText}-${index}`}
                                                    className="px-2 text-sm font-medium text-gray-400"
                                                >
                                                    {labelText}
                                                </span>
                                            );
                                        }

                                        const numberClasses = [
                                            "flex h-[36px] w-[36px] items-center justify-center rounded-full text-[16px] transition",
                                            isActive
                                                ? "bg-[#DB1A21] text-white"
                                                : "text-gray-600 hover:text-[#DB1A21]",
                                        ].join(" ");

                                        if (isActive || isDisabled) {
                                            return (
                                                <span
                                                    key={`${labelText}-${index}`}
                                                    className={numberClasses}
                                                    aria-current={isActive ? "page" : undefined}
                                                >
                                                    {labelText}
                                                </span>
                                            );
                                        }

                                        return (
                                            <Link
                                                key={`${labelText}-${index}`}
                                                href={link.url}
                                                preserveScroll
                                                className={numberClasses}
                                            >
                                                {labelText}
                                            </Link>
                                        );
                                    })}
                                </nav>
                            )} */}
                        </>
                    ) : (
                        <div className="mt-8 rounded-2xl border border-dashed border-gray-200 bg-white px-6 py-16 text-center shadow-sm">
                            <p className="text-lg font-semibold text-gray-900">{emptyStateTitle}</p>
                            <p className="mt-2 text-sm text-gray-600">{emptyStateDescription}</p>
                            <button
                                type="button"
                                onClick={handleClearFilters}
                                className="mt-6 inline-flex items-center justify-center rounded-full border border-gray-200 px-5 py-2.5 text-sm font-semibold text-gray-800 transition hover:border-primary hover:text-primary"
                            >
                                {clearSearchLabel}
                            </button>
                        </div>
                    )}
                </section>
            </StorefrontLayout>
        </>
    );
}
