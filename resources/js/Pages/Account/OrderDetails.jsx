import { useEffect, useMemo, useState } from "react";
import { Link, usePage, router } from "@inertiajs/react";
import Header from "@/Components/Header";
import Breadcrumb from "@/Components/Breadcrumb";
import Footer from "@/Components/Footer";
import viewDetail from "@/assets/icons/view-detail.svg";
import arrowLeftRed from "@/images/arrow-left-red.svg";
import { useI18n } from "@/Contexts/I18nContext";
import { OrderActionButton } from "@/Components/OrderActionButton";
import OrderProgress from "@/Pages/Account/OrderDetails/components/OrderProgress";
import ProductTable from "@/Pages/Account/OrderDetails/components/ProductTable";
import TrackingTimeline from "@/Pages/Account/OrderDetails/components/TrackingTimeline";
import {
    OrderInformationCard,
    ShippingCard,
    ShippingDetails,
} from "@/Pages/Account/OrderDetails/components/OrderSummaryCards";
import { buildBreadcrumbItems } from "@/Pages/Account/OrderDetails/constants.jsx";
import { orderActionTranslationKeys, statusThemes } from "@/Pages/Account/Orders/constants";
import { formatShortDate } from "@/Pages/Orders/trackUtils";
import { copyToClipboard } from "@/utils/clipboard";
import arrowLeft from "@/assets/icons/arrow-left.svg";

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
        // { label: "Contact Seller", variant: "outline" }
    ],
    completed: [
        { label: "Mark as Received", variant: "done" },
        { label: "Return Product(s)", variant: "outline" },
    ],
    cancelled: [{ label: "Buy Again", variant: "outline" }],
};

const PAYMENT_METHOD_LABELS = {
    cod: { key: "orders.paymentMethods.cod", fallback: "Cash on delivery" },
    emoney: { key: "orders.paymentMethods.emoney", fallback: "E-money" },
    khqr: { key: "orders.paymentMethods.khqr", fallback: "KHQR" },
    bank_transfer: { key: "orders.paymentMethods.bankTransfer", fallback: "Bank transfer" },
    card: { key: "orders.paymentMethods.card", fallback: "Card" },
};

const DEFAULT_DIAL_CODE = "+855";

const resolveCountryLabel = (country, t) => {
    const normalized = String(country ?? "").trim();

    if (!normalized) {
        return "";
    }

    const key = normalized.toLowerCase();

    if (["kh", "khm", "cambodia"].includes(key)) {
        return t ? t("checkout.forms.countries.cambodia", "Cambodia") : "Cambodia";
    }

    return normalized;
};

const normalizeOrderStatus = (status) => {
    const normalized = String(status ?? "").toLowerCase();
    return normalized === "in_delivery" ? "delivering" : normalized;
};

const resolveOrderActions = (order, status) => {
    if (Array.isArray(order?.actions) && order.actions.length > 0) {
        return order.actions;
    }

    return actionPresets[status] ?? [];
};

const resolvePaymentMethod = (payment = {}, t) => {
    const raw = payment?.method ?? payment?.provider ?? payment?.channel ?? "";
    const normalized = String(raw).trim().toLowerCase();

    if (!normalized) {
        return null;
    }

    if (PAYMENT_METHOD_LABELS[normalized]) {
        const { key, fallback } = PAYMENT_METHOD_LABELS[normalized];
        return t ? t(key, fallback) : fallback;
    }

    return String(raw).replace(/_/g, " ");
};

const resolvePaymentStatus = (orderStatus, payment, t) => {
    const paymentStatus = typeof payment === "string" ? payment : payment?.status;
    const method =
        typeof payment === "object"
            ? (payment?.method ?? payment?.provider ?? payment?.channel ?? "")
            : "";
    const normalizedStatus = String(paymentStatus ?? "").toLowerCase();
    const normalizedMethod = String(method ?? "").toLowerCase();
    const translateStatus = (key, fallback) => (t ? t(key, fallback) : fallback);

    if (normalizedStatus) {
        if (normalizedStatus === "pending") {
            return translateStatus("orders.paymentStatuses.unpaid", "Unpaid");
        }

        if (normalizedStatus === "refunded") {
            return translateStatus("orders.paymentStatuses.refunded", "Refunded");
        }

        if (normalizedStatus === "failed") {
            return translateStatus("orders.paymentStatuses.paymentFailed", "Payment failed");
        }

        if (normalizedStatus.startsWith("cod")) {
            return normalizedStatus.includes("paid")
                ? translateStatus("orders.paymentStatuses.paid", "Paid")
                : translateStatus("orders.paymentStatuses.unpaid", "Unpaid");
        }

        if (["paid", "success", "succeeded"].includes(normalizedStatus)) {
            return translateStatus("orders.paymentStatuses.paid", "Paid");
        }

        if (normalizedStatus === "unpaid") {
            return translateStatus("orders.paymentStatuses.unpaid", "Unpaid");
        }

        return String(paymentStatus);
    }

    if (normalizedMethod === "cod") {
        return translateStatus("orders.paymentStatuses.unpaid", "Unpaid");
    }

    if (orderStatus === "waiting_payment") {
        return translateStatus("orders.paymentStatuses.unpaid", "Unpaid");
    }

    if (orderStatus === "cancelled") {
        return translateStatus("orders.paymentStatuses.canceled", "Canceled");
    }

    return translateStatus("orders.paymentStatuses.paid", "Paid");
};

const resolveShippingCountry = (order, tracking) => {
    const structuredAddress = order?.shipping_address ?? tracking?.shipping_address ?? null;

    if (
        structuredAddress &&
        typeof structuredAddress === "object" &&
        !Array.isArray(structuredAddress)
    ) {
        return (
            structuredAddress.country ??
            structuredAddress.country_code ??
            structuredAddress.countryCode ??
            null
        );
    }

    const rawAddress = order?.shippingAddress ?? tracking?.shippingAddress ?? "";

    if (/\bCambodia\b/i.test(rawAddress)) {
        return "Cambodia";
    }

    if (/\bKH\b/i.test(rawAddress)) {
        return "KH";
    }

    return null;
};

const formatPhoneNumber = (phone, country) => {
    const normalized = String(phone ?? "").trim();

    if (normalized === "") {
        return "";
    }

    if (normalized.startsWith("+")) {
        return normalized;
    }

    const normalizedCountry = String(country ?? "").toLowerCase();

    if (normalizedCountry === "kh" || normalizedCountry === "cambodia") {
        if (normalized.startsWith("855")) {
            return `+${normalized}`;
        }

        return `${DEFAULT_DIAL_CODE} ${normalized}`.trim();
    }

    return normalized;
};

const normalizeAddress = (value, t) => {
    const replaceCountryCodes = (text) => text.replace(/\bKH\b/gi, resolveCountryLabel("KH", t));

    if (!value) {
        return "";
    }

    if (Array.isArray(value)) {
        return value
            .filter(Boolean)
            .map((part) => replaceCountryCodes(String(part)))
            .join(", ");
    }

    if (typeof value === "object") {
        const parts = [
            value.address_line ?? value.addressLine ?? null,
            value.commune_name ?? value.communeName ?? null,
            value.district_name ?? value.districtName ?? null,
            value.province_name ?? value.provinceName ?? null,
            value.country ?? value.country_code ?? value.countryCode ?? null,
        ].filter(Boolean);

        if (parts.length > 0) {
            return parts
                .map((part, index) => {
                    const isCountryPart = index === parts.length - 1;
                    return isCountryPart ? resolveCountryLabel(part, t) : String(part);
                })
                .join(", ");
        }

        return Object.values(value)
            .filter(Boolean)
            .map((part) => replaceCountryCodes(String(part)))
            .join(", ");
    }

    if (typeof value === "string") {
        return replaceCountryCodes(value);
    }

    return String(value ?? "");
};

const mapOrderItem = (item = {}) => {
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
    const finalPrice = variant?.final_price ?? item?.final_price ?? item?.price ?? 0;
    const finalPriceDisplay =
        variant?.final_price_display ??
        item?.final_price_display ??
        item?.price_display ??
        String(finalPrice);
    const oldPrice = variant?.old_price ?? item?.old_price ?? null;
    const oldPriceDisplay =
        variant?.old_price_display ??
        item?.old_price_display ??
        (oldPrice != null ? String(oldPrice) : null);
    const lineTotal = item?.lineTotal ?? item?.line_total ?? finalPrice * (item?.quantity ?? 0);
    const lineTotalDisplay =
        item?.line_total_display ?? item?.lineTotalDisplay ?? String(lineTotal);

    return {
        id: item?.id ?? item?.productVariantId ?? item?.productId ?? item?.sku ?? null,
        name: productName,
        variant: variantLabel,
        quantity: item?.quantity ?? 0,
        price: finalPriceDisplay,
        oldPrice: oldPriceDisplay,
        image: variant?.image ?? item?.image ?? product?.image ?? "",
        lineTotal: lineTotalDisplay,
        product_id: item?.product_id ?? item?.productId ?? product?.id ?? null,
        product_variant_id:
            item?.product_variant_id ?? item?.productVariantId ?? variant?.id ?? null,
    };
};

const mapOrderPayload = (order, tracking, fallbackCode, t) => {
    const rawNumber =
        order?.sellerOrderNumber ??
        order?.seller_order_number ??
        order?.orderNumber ??
        order?.code ??
        fallbackCode ??
        "";
    const sanitizedNumber = rawNumber ? String(rawNumber).replace(/^#/, "") : "";
    const status = normalizeOrderStatus(order?.status ?? tracking?.status ?? "");
    const payment = order?.payment ?? {};
    const shippingCountry = resolveShippingCountry(order, tracking);
    const shippingAddress =
        order?.shipping_address ?? order?.shippingAddress ?? tracking?.shippingAddress ?? "";
    const createdAt = order?.createdAt ?? tracking?.placedAt ?? "";
    const seller = order?.seller ?? null;
    const items = (order?.items ?? []).map(mapOrderItem);

    return {
        code: sanitizedNumber,
        orderNumber: sanitizedNumber ? `#${sanitizedNumber}` : "",
        status,
        is_received: order?.is_received ?? false,
        is_rated: order?.is_rated ?? false,
        sellerName: seller?.name ?? "",
        sellerImageUrl: seller?.image_url ?? "",
        items,
        totals: {
            subtotal: order?.subtotal_display ?? order?.subtotalDisplay ?? order?.subtotal ?? null,
            shipping:
                order?.shipping_total_display ??
                order?.shippingTotalDisplay ??
                order?.shippingTotal ??
                null,
            total: order?.total_display ?? order?.totalDisplay ?? order?.total ?? null,
        },
        shipping: {
            fullName: order?.customer?.name ?? "",
            phone: formatPhoneNumber(order?.customer?.phone ?? "", shippingCountry),
            address: normalizeAddress(shippingAddress, t),
        },
        paymentMethodLabel: resolvePaymentMethod(payment, t),
        paymentStatusLabel: resolvePaymentStatus(status, payment, t),
        createdAt,
        estimatedDelivery: tracking?.estimatedDeliveryDate ?? "",
        carrier: tracking?.carrier ?? "",
        trackingNumber: tracking?.trackingNumber ?? "",
        shippingMethod:
            order?.shipping?.method ??
            order?.shipping?.service_code ??
            tracking?.shippingMethod ??
            order?.shippingMethod ??
            "",
        statusHistories: tracking?.statusHistories ?? [],
        actions: resolveOrderActions(order, status),
        note: order?.note ?? order?.notes ?? "",
    };
};

const getOrderActions = (order) => {
    const baseActions = order?.actions && order.actions.length > 0 ? order.actions : [];
    const isReceived = order?.is_received ?? false;
    const isRated = order?.is_rated ?? false;
    const isCompleted = (order?.status ?? "") === "completed";
    const sanitizedActions = isRated
        ? baseActions.filter((action) => action.label !== "Rate")
        : baseActions;

    if (!isReceived || !isCompleted) {
        return sanitizedActions;
    }

    const filteredActions = sanitizedActions.filter(
        (action) => action.label !== "Mark as Received"
    );

    if (isRated || filteredActions.some((action) => action.label === "Rate")) {
        return filteredActions.filter((action) => action.label !== "Rate");
    }

    return [{ label: "Rate", variant: "highlight" }, ...filteredActions];
};

export default function OrderDetails({ order, tracking, orderCode }) {
    const { auth } = usePage().props;
    const { t } = useI18n();
    const breadcrumbItems = buildBreadcrumbItems(t);

    const normalizedOrder = useMemo(
        () => mapOrderPayload(order, tracking, orderCode, t),
        [order, tracking, orderCode, t]
    );
    const [hasRated, setHasRated] = useState(normalizedOrder.is_rated ?? false);
    const [hasReceived, setHasReceived] = useState(normalizedOrder.is_received ?? false);

    useEffect(() => {
        setHasRated(normalizedOrder.is_rated ?? false);
        setHasReceived(normalizedOrder.is_received ?? false);
    }, [normalizedOrder.is_rated, normalizedOrder.is_received]);

    const orderStatus = normalizedOrder.status || "completed";
    const statusTheme = statusThemes[orderStatus] ?? null;
    const statusLabel =
        statusTheme && statusTheme.label
            ? t(statusTheme.labelKey ?? statusTheme.label)
            : (tracking?.statusLabel ?? t("orders.statuses.completed"));
    const statusTextClass =
        statusTheme?.badgeClass?.split(" ").find((className) => className.startsWith("text-")) ??
        "text-[#389E0D]";
    const estimatedDeliveryDateLabel = normalizedOrder.estimatedDelivery
        ? formatShortDate(normalizedOrder.estimatedDelivery)
        : normalizedOrder.createdAt
          ? formatShortDate(normalizedOrder.createdAt)
          : null;
    const deliveryEstimateLabel = estimatedDeliveryDateLabel
        ? t("orders.details.deliverBy", {
              fallback: "Deliver by {{date}}",
              values: { date: estimatedDeliveryDateLabel },
          })
        : null;
    const orderInfoSummary = {
        paymentMethod: normalizedOrder.paymentMethodLabel,
        paymentStatus: normalizedOrder.paymentStatusLabel,
        createdAt: estimatedDeliveryDateLabel,
    };
    const formattedOrderNumber =
        normalizedOrder.orderNumber ||
        (orderCode ? (orderCode.startsWith("#") ? orderCode : `#${orderCode}`) : "");
    const handleCopyOrderNumber = () => copyToClipboard(normalizedOrder.code);
    const resolvedActions = getOrderActions({
        ...normalizedOrder,
        is_rated: hasRated,
        is_received: hasReceived,
    });
    const translateActionLabel = (action) => {
        const translationKey =
            action.labelKey ?? orderActionTranslationKeys[action.label] ?? undefined;
        const translated = translationKey ? t(translationKey) : action.label;
        if (translated && translated !== translationKey) {
            return translated;
        }

        return action.label;
    };
    const mobileActionColumns = resolvedActions.length === 1 ? "grid-cols-1" : "grid-cols-2";

    const navigateToReviewPage = () => {
        if (!normalizedOrder.code) {
            return;
        }

        router.visit(route("account.orders.review", normalizedOrder.code));
    };
    const handleMarkReceived = () => {
        if (!normalizedOrder.code) {
            return;
        }

        router.patch(
            route("account.orders.received", { order: normalizedOrder.code }),
            {},
            {
                preserveScroll: true,
                onSuccess: () => setHasReceived(true),
            }
        );
    };
    const handleReturnProducts = () => {
        if (typeof window !== "undefined") {
            window.location.href = "/products";
        }
    };
    const resolveActionHandler = (action) => {
        switch (action.label) {
            case "Rate":
                return navigateToReviewPage;
            case "Mark as Received":
                return handleMarkReceived;
            case "Return Product(s)":
                return handleReturnProducts;
            default:
                return undefined;
        }
    };

    return (
        <div className="min-h-screen bg-white sm:bg-[#FBFBFB]">
            <Header user={auth?.user} />

            <div className="flex items-center justify-between p-4 lg:hidden">
                <Link
                    href={route("account.orders")}
                    aria-label={t("orders.details.backToOrdersAria", "Back to account orders")}
                >
                    <img src={arrowLeft} alt="" className="h-6 w-6" />
                </Link>
                <h2 className="text-base font-medium text-gray-900">
                    {t("orders.details.title", "Order Details")}
                </h2>
                <span className="h-8 w-8" aria-hidden="true" />
            </div>
            <div className="hidden flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] sm:flex">
                <nav className="mx-auto flex w-full max-w-[1320px] items-center gap-3 px-4 py-[26px]">
                    <Breadcrumb items={breadcrumbItems} className="px-4 text-base" />
                </nav>
            </div>

            <main className="mx-auto mt-4 max-w-[1320px] px-4 pb-28 sm:mt-8 sm:pb-20">
                <div className="flex flex-col xl:flex-row gap-8">
                    <section className="w-full xl:flex-1 flex flex-col gap-5 bg-[#FFFFFF] rounded-md p-0 sm:px-6 lg:px-8 sm:py-6">
                        <header className="px-4 py-5 sm:p-6">
                            <div className="flex flex-col gap-3 sm:border-b border-gray-200 border-dashed pb-6">
                                <div className="flex items-center justify-between sm:hidden">
                                    <div className="flex flex-wrap items-center gap-1 sm:hidden">
                                        <span className="text-sm font-medium text-[#A8071A]">
                                            {formattedOrderNumber}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleCopyOrderNumber}
                                            aria-label={t(
                                                "orders.details.copyOrderNumber",
                                                "Copy order number"
                                            )}
                                        >
                                            <img src={viewDetail} alt="" className="h-4 w-4" />
                                        </button>
                                    </div>
                                    <div
                                        className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            statusTheme?.badgeClass ?? "bg-[#F6FFED] text-[#389E0D]"
                                        }`}
                                    >
                                        {statusLabel}
                                    </div>
                                </div>

                                <div className="hidden items-center justify-between sm:flex">
                                    <div className="flex flex-wrap items-center gap-1">
                                        <p className="text-sm font-medium text-[#1A1A1A] md:text-xl">
                                            {t("orders.details.title", "Order Details")} -{" "}
                                        </p>
                                        <span className="text-sm font-medium text-[#A8071A] md:text-xl">
                                            {formattedOrderNumber}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={handleCopyOrderNumber}
                                            aria-label={t(
                                                "orders.details.copyOrderNumber",
                                                "Copy order number"
                                            )}
                                        >
                                            <img
                                                src={viewDetail}
                                                alt=""
                                                className="h-4 w-4 sm:h-5 sm:w-5"
                                            />
                                        </button>
                                    </div>
                                    <div
                                        className={`px-3 py-1 rounded-full text-xs font-medium md:text-sm ${
                                            statusTheme?.badgeClass ?? "bg-[#F6FFED] text-[#389E0D]"
                                        }`}
                                    >
                                        {statusLabel}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 hidden py-3 flex-wrap items-center justify-end gap-3 sm:flex md:gap-4 lg:gap-6">
                                {resolvedActions.map((action) => {
                                    const onClick = resolveActionHandler(action);
                                    return (
                                        <OrderActionButton
                                            key={action.label}
                                            label={translateActionLabel(action)}
                                            variant={action.variant}
                                            iconKey={action.label}
                                            onClick={onClick}
                                        />
                                    );
                                })}
                            </div>

                            <OrderProgress
                                status={orderStatus}
                                statusHistories={normalizedOrder.statusHistories}
                                placedAt={normalizedOrder.createdAt}
                            />
                        </header>

                        <section className="grid gap-6 lg:grid-cols-2">
                            <OrderInformationCard
                                orderNumber={formattedOrderNumber}
                                summary={orderInfoSummary}
                                statusLabel={statusLabel}
                                statusClassName={statusTextClass}
                                paymentStatusLabel={normalizedOrder.paymentStatusLabel}
                            />
                            <ShippingCard shipping={normalizedOrder.shipping} />
                        </section>

                        <ProductTable
                            items={normalizedOrder.items}
                            sellerName={normalizedOrder.sellerName}
                            sellerImageUrl={normalizedOrder.sellerImageUrl}
                            totals={normalizedOrder.totals}
                            note={normalizedOrder.note}
                        />
                    </section>

                    <aside className="w-full xl:w-[32%] flex flex-col-reverse sm:flex-col gap-5">
                        <TrackingTimeline
                            status={orderStatus}
                            statusHistories={normalizedOrder.statusHistories}
                        />
                        <ShippingDetails
                            status={orderStatus}
                            carrier={normalizedOrder.carrier}
                            trackingNumber={normalizedOrder.trackingNumber}
                            shippingMethod={normalizedOrder.shippingMethod}
                            estimatedDeliveryLabel={deliveryEstimateLabel}
                            orderNumber={normalizedOrder.code}
                        />
                    </aside>
                </div>

                <div
                    className={`fixed inset-x-0 bottom-0 z-40 grid ${mobileActionColumns} gap-3 border-t border-gray-200 bg-white px-4 py-3 pb-6 shadow-[0_-6px_16px_rgba(0,0,0,0.08)] sm:hidden`}
                >
                    {resolvedActions.map((action) => {
                        const onClick = resolveActionHandler(action);
                        return (
                            <OrderActionButton
                                key={action.label}
                                label={translateActionLabel(action)}
                                variant={action.variant}
                                iconKey={action.label}
                                className="w-full justify-center"
                                onClick={onClick}
                            />
                        );
                    })}
                </div>

                <a href="/account/orders" className="hidden sm:block">
                    <button className="mt-10 flex w-full items-center justify-center gap-3 rounded-full border border-[#DB1A21] bg-white px-6 py-4 sm:w-auto sm:justify-start">
                        <img src={arrowLeftRed} alt={t("common.arrowLeftAlt", "Arrow left")} />
                        <span className="font-semibold text-[#DB1A21]">
                            {t("orders.details.backToOrders", "Back to Orders List")}
                        </span>
                    </button>
                </a>
            </main>

            <div className="hidden sm:block">
                <Footer />
            </div>
        </div>
    );
}
