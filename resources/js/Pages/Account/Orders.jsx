import { useState, useEffect, useCallback, useMemo } from "react";
import { Head, Link, router } from "@inertiajs/react";
import AccountLayout from "@/Layouts/AccountLayout";
import chevronLeft from "@/assets/icons/chevron-left.svg";
import chevronRight from "@/assets/icons/chevron-right.svg";
import searchIcon from "@/assets/icons/search-2.svg";
import OrderList from "./Orders/components/OrderList";
import arrowLeft from "@/assets/icons/arrow-left.svg";
import { useI18n } from "@/Contexts/I18nContext";
import { filterTabs } from "./Orders/constants";
import orderService from "@/services/orderService";

const hiddenCountStatuses = new Set(["completed", "cancelled"]);
const defaultVendor = "Metmall";

const normalizeOrderStatus = (status) => (status === "in_delivery" ? "delivering" : status);

const actionPresets = {
    waiting_payment: [
        { label: "Pay Now", variant: "primary" },
        { label: "Cancel Order", variant: "outlineDanger" },
    ],
    waiting_confirmation: [
        // { label: "Contact Seller", variant: "outline" },
        { label: "Cancel Order", variant: "outlineDanger" },
    ],
    packaging: [
        // { label: "Contact Seller", variant: "outline" }
    ],
    delivering: [
        // { label: "Contact Seller", variant: "outline" },
        { label: "Track Order", variant: "track" },
    ],
    completed: [
        { label: "Mark as Received", variant: "done" },
        { label: "Return Product(s)", variant: "outline" },
    ],
    cancelled: [{ label: "Buy Again", variant: "outline" }],
};

const resolveOrderActions = (order, status) => {
    if (Array.isArray(order.actions) && order.actions.length > 0) {
        return order.actions;
    }

    return actionPresets[status] ?? [];
};

const mapOrderItem = (item) => {
    const variant = item?.variant ?? {};
    const product = item?.product ?? {};
    const productName = item?.product_name ?? product?.name ?? item?.name ?? variant?.name ?? "";
    const variantLabel =
        item?.variant_label ??
        variant?.label ??
        item?.variant_name ??
        variant?.name ??
        item?.sku ??
        "";
    const finalPrice = item?.final_price ?? variant?.final_price ?? item?.price ?? 0;
    const finalPriceDisplay =
        item?.final_price_display ?? variant?.final_price_display ?? item?.price_display ?? null;
    const oldPrice = item?.old_price ?? variant?.old_price ?? null;
    const oldPriceDisplay =
        item?.old_price_display ?? variant?.old_price_display ?? item?.oldPriceDisplay ?? null;

    return {
        id: item?.id ?? item?.productVariantId ?? item?.productId,
        product_id: item?.product_id ?? item?.productId ?? product?.id ?? null,
        product_variant_id:
            item?.product_variant_id ?? item?.productVariantId ?? variant?.id ?? null,
        name: productName,
        variant: variantLabel,
        quantity: item?.quantity ?? 0,
        price: item?.price ?? 0,
        price_display: item?.price_display ?? null,
        final_price: finalPrice,
        final_price_display: finalPriceDisplay,
        oldPrice,
        oldPriceDisplay,
        image: item?.image ?? variant?.image ?? product?.image ?? "",
    };
};

const mapOrder = (order) => {
    const sellerOrderNumber =
        order?.sellerOrderNumber ??
        order?.seller_order_number ??
        order?.code ??
        order?.orderNumber ??
        "";
    const normalizedOrderNumber = sellerOrderNumber.startsWith("#")
        ? sellerOrderNumber.slice(1)
        : sellerOrderNumber;
    const status = normalizeOrderStatus(order?.status ?? "");

    return {
        id: order?.id ?? sellerOrderNumber,
        code: normalizedOrderNumber,
        orderNumber: normalizedOrderNumber ? `#${normalizedOrderNumber}` : "",
        vendor: order?.seller?.name ?? order?.vendor ?? defaultVendor,
        placedAt: order?.createdAt ?? order?.placedAt ?? "",
        status,
        is_received: order?.is_received ?? order?.isReceived ?? false,
        is_rated: order?.is_rated ?? order?.isRated ?? false,
        total: order?.total ?? 0,
        total_display: order?.total_display ?? order?.totalDisplay ?? null,
        items: (order?.items ?? []).map(mapOrderItem),
        actions: resolveOrderActions(order, status),
    };
};

export default function Orders({ orders = {}, tabCounts = {}, activeStatus = null, search = "" }) {
    const { t } = useI18n();
    const [activeTab, setActiveTab] = useState(activeStatus ?? filterTabs[0].value);
    const [searchTerm, setSearchTerm] = useState(search ?? "");
    const headTitle = t("account.orders.headTitle", "My Orders");
    const ordersTitle = t("account.navigation.orders", "Orders");
    const searchAriaLabel = t("account.orders.searchAria", "Search orders");
    const backToOverviewLabel = t("account.orders.backToOverviewAria", "Back to account overview");
    const previousLabel = t("account.orders.pagination.previous", "Previous");
    const nextLabel = t("account.orders.pagination.next", "Next");
    const normalizedOrders = useMemo(() => {
        const orderList = Array.isArray(orders) ? orders : (orders?.data ?? []);
        return orderList.map(mapOrder);
    }, [orders]);

    const placeholderLong = t("orders.search.placeholderLong");
    const placeholderShort = t("common.searchPlaceholder");
    const getVisibleTabsContainer = useCallback(() => {
        if (typeof document === "undefined") {
            return null;
        }

        const containers = document.querySelectorAll("[data-orders-tabs]");

        return Array.from(containers).find((container) => container.offsetParent !== null) ?? null;
    }, []);

    useEffect(() => {
        setSearchTerm(search ?? "");
    }, [search]);

    const handleSearch = useCallback(() => {
        const trimmed = searchTerm.trim();
        const currentSearch = (search ?? "").trim();

        if (trimmed === currentSearch) {
            return;
        }

        const params = {
            status: activeTab,
            page: 1,
        };

        if (trimmed) {
            params.search = trimmed;
        }

        router.visit(route("account.orders", params), {
            preserveScroll: true,
            preserveState: true,
        });
    }, [searchTerm, search, activeTab]);

    const handleSearchKeyDown = (event) => {
        if (event.key === "Enter") {
            handleSearch();
        }
    };

    const normalizedSearch = searchTerm.trim();

    const statusCounts =
        tabCounts && Object.keys(tabCounts).length > 0
            ? tabCounts
            : normalizedOrders.reduce((accumulator, order) => {
                accumulator[order.status] = (accumulator[order.status] ?? 0) + 1;
                return accumulator;
            }, {});

    const localizedFilterTabs = filterTabs.map((tab) => ({
        ...tab,
        label: t(tab.labelKey ?? tab.label),
    }));

    const tabsWithCounts = localizedFilterTabs.map((tab) => {
        if (hiddenCountStatuses.has(tab.value)) {
            return tab;
        }

        return {
            ...tab,
            count: statusCounts[tab.value] ?? 0,
        };
    });

    const paginationMeta = orders?.meta ?? {};
    const currentPage = paginationMeta.current_page ?? 1;
    const totalPages = paginationMeta.last_page ?? 1;

    const handlePageChange = (page) => {
        if (page < 1 || page > totalPages) {
            return;
        }

        const params = {
            status: activeTab,
            page,
        };

        if (normalizedSearch) {
            params.search = normalizedSearch;
        }

        router.visit(route("account.orders", params), { preserveScroll: true });
    };

    const handleMarkReceived = (order) => {
        if (!order?.code) {
            return;
        }

        const params = {
            order: order.code,
            status: activeTab,
            page: currentPage,
        };

        if (normalizedSearch) {
            params.search = normalizedSearch;
        }

        router.patch(
            route("account.orders.received", params),
            {},
            {
                preserveScroll: true,
                preserveState: true,
                only: ["orders"],
            }
        );
    };

    const handleTrackOrder = (order) => {
        const orderNumber = order?.code;
        if (!orderNumber) {
            return;
        }

        const query = `order_number=${encodeURIComponent(orderNumber)}`;

        if (typeof route === "function") {
            try {
                router.visit(`${route("orders.track")}?${query}`);
                return;
            } catch {
                // fall back to raw url below
            }
        }

        router.visit(`/track-order?${query}`);
    };


    const handleCancelOrder = (order) => {
        orderService.cancel(order?.id);
        console.log(order)
    };

    const scrollTabIntoView = useCallback(
        (value) => {
            const container = getVisibleTabsContainer();
            const tab = container?.querySelector(`[data-tab-value="${value}"]`);

            if (!tab || !container) {
                return;
            }

            const tabRect = tab.getBoundingClientRect();
            const containerRect = container.getBoundingClientRect();
            const maxLeft = container.scrollWidth - container.clientWidth;
            const targetLeft =
                tabRect.left -
                containerRect.left +
                container.scrollLeft -
                (containerRect.width - tabRect.width) / 2;

            container.scrollTo({
                left: Math.max(0, Math.min(targetLeft, maxLeft)),
                behavior: "smooth",
            });
        },
        [getVisibleTabsContainer]
    );

    useEffect(() => {
        scrollTabIntoView(activeTab);
    }, [activeTab, scrollTabIntoView]);

    const handleTabChange = (value) => {
        if (value === activeTab) {
            return;
        }

        const params = {
            status: value,
            page: 1,
        };

        if (normalizedSearch) {
            params.search = normalizedSearch;
        }

        router.visit(route("account.orders", params), {
            preserveScroll: true,
            onSuccess: () => setActiveTab(value),
        });
    };

    return (
        <>
            <Head title={headTitle} />
            <AccountLayout
                title={ordersTitle}
                active="account.orders"
                showMobileMenu={false}
                showMobileFooter={false}
            >
                <section className="px-0 sm:px-3">
                    <div className="flex items-center justify-between lg:hidden">
                        <Link href={route("account.overview")} aria-label={backToOverviewLabel}>
                            <img src={arrowLeft} alt="" className="h-6 w-6" />
                        </Link>
                        <h2 className="text-base font-medium text-gray-900">{ordersTitle}</h2>
                        <span className="h-8 w-8" aria-hidden="true" />
                    </div>

                    <div className="hidden sm:flex w-full items-center overflow-hidden rounded-md border border-gray-100 bg-white">
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="ml-4 flex h-8 w-8 items-center justify-center"
                            aria-label={searchAriaLabel}
                        >
                            <img src={searchIcon} alt="" className="h-6 w-6" />
                        </button>
                        <input
                            type="text"
                            placeholder={placeholderLong}
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            className="flex-1 bg-transparent border-none px-4 py-3 text-sm text-dark placeholder:text-[#CCCCCC] focus:outline-none focus:ring-0 focus:border-transparent"
                        />
                    </div>

                    <div className="mt-3 flex h-10 w-full items-center overflow-hidden rounded-md border border-gray-100 bg-white sm:hidden">
                        <button
                            type="button"
                            onClick={handleSearch}
                            className="ml-3 flex h-6 w-6 items-center justify-center"
                            aria-label={searchAriaLabel}
                        >
                            <img src={searchIcon} alt="" className="h-4 w-4" />
                        </button>
                        <input
                            type="text"
                            placeholder={placeholderShort}
                            value={searchTerm}
                            onChange={(event) => setSearchTerm(event.target.value)}
                            onKeyDown={handleSearchKeyDown}
                            className="flex-1 bg-transparent border-none px-3 text-xs text-dark placeholder:text-[#CCCCCC] focus:outline-none focus:ring-0 focus:border-transparent"
                        />
                    </div>

                    <div
                        data-orders-tabs
                        className="mt-4 border-b border-gray-100 sm:border-none overflow-x-auto scrollbar-hide sm:mt-6"
                    >
                        <div className="flex flex-nowrap gap-4 min-w-max scroll-smooth">
                            {tabsWithCounts.map((tab) => {
                                const isActive = tab.value === activeTab;
                                const hasCount =
                                    tab.count !== undefined &&
                                    tab.count !== null &&
                                    tab.count !== 0;

                                return (
                                    <button
                                        key={tab.value}
                                        onClick={() => handleTabChange(tab.value)}
                                        data-tab-value={tab.value}
                                        className={`flex items-center gap-2 pb-2 text-xs font-medium transition border-b-2 whitespace-nowrap sm:text-base sm:font-light ${isActive
                                            ? "border-[#D71E28] text-[#D71E28]"
                                            : "border-transparent text-gray-400 sm:hover:text-[#D71E28] sm:hover:border-[#D71E28]"
                                            }`}
                                    >
                                        <span>{tab.label}</span>

                                        {hasCount && (
                                            <span
                                                className={`
                                                    inline-flex items-center justify-center
                                                    min-w-5 h-5 px-1.5
                                                    text-[10px] sm:text-xs font-medium
                                                    rounded-full
                                                ${isActive
                                                        ? "text-[#D71E28] bg-[#FFF1F0]"
                                                        : "bg-[#F2F2F2]"
                                                    }`}
                                            >
                                                {tab.count > 99 ? "99+" : tab.count}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </section>

                <OrderList
                    orders={normalizedOrders}
                    onMarkReceived={handleMarkReceived}
                    onTrackOrder={handleTrackOrder}
                    onCancelOrder={handleCancelOrder}
                />

                {normalizedOrders.length > 0 && totalPages > 1 && (
                    <nav
                        className="hidden items-center justify-center gap-2 p-4 sm:flex"
                        aria-label="Pagination"
                    >
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-500 transition hover:border-[#D71E28] hover:text-[#D71E28] disabled:bg-[#F2F2F2] disabled:border-none"
                        >
                            <img src={chevronLeft} alt={previousLabel} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                            <button
                                key={page}
                                onClick={() => handlePageChange(page)}
                                className={`inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold transition ${page === currentPage
                                    ? "bg-[#D71E28] text-white"
                                    : "text-gray-600 hover:bg-[#FFF0F2]"
                                    }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            type="button"
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-gray-200 bg-white text-sm font-semibold text-gray-500 transition hover:border-[#D71E28] hover:text-[#D71E28] disabled:bg-[#F2F2F2] disabled:border-none"
                        >
                            <img src={chevronRight} alt={nextLabel} />
                        </button>
                    </nav>
                )}
            </AccountLayout>
        </>
    );
}
