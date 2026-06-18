import { Head, Link, usePage } from "@inertiajs/react";
import { useEffect, useMemo, useState } from "react";
import successBg from "@/images/products/successfull.png";
import tickSuccessful from "@/images/products/tick-successful.svg";
import starSvg from "@/images/products/star.svg";
import rightArrow from "@/images/right.svg";
import arrowLeftRed from "@/images/arrow-left-red.svg";
import orderService from "@/services/orderService";
import checkoutService from "@/services/checkoutService";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";
import { cartStore } from "@/stores/cartStore";

const ordersTabStatuses = new Set([
    "waiting_payment",
    "waiting_confirmation",
    "packaging",
    "delivering",
    "completed",
    "cancelled",
]);

const DEFAULT_DIAL_CODE = "+855";
const PAYMENT_METHOD_LABELS = {
    cod: "Cash on delivery (COD)",
    emoney: "E-money",
    khqr: "KHQR",
    bank_transfer: "Bank transfer",
    card: "Card",
};

const formatPhoneNumber = (phone, dialCode = DEFAULT_DIAL_CODE) => {
    const normalized = String(phone ?? "").trim();
    const resolvedDialCode = String(dialCode ?? DEFAULT_DIAL_CODE).trim();

    if (!normalized) {
        return "";
    }

    if (normalized.startsWith("+")) {
        return normalized;
    }

    const rawDialCode = resolvedDialCode.replace("+", "");

    if (normalized.startsWith(rawDialCode)) {
        return `+${normalized}`;
    }

    return `${resolvedDialCode} ${normalized}`.trim();
};

const resolvePaymentMethodLabel = (payment = {}) => {
    const raw = payment?.method ?? payment?.provider ?? payment?.channel ?? "";
    const normalized = String(raw ?? "")
        .trim()
        .toLowerCase();

    if (!normalized) {
        return "";
    }

    if (PAYMENT_METHOD_LABELS[normalized]) {
        return PAYMENT_METHOD_LABELS[normalized];
    }

    return String(raw).replace(/_/g, " ");
};

const PAID_PAYMENT_STATUSES = new Set(["paid", "success", "completed"]);
const UNPAID_PAYMENT_STATUSES = new Set([
    "pending",
    "processing",
    "unpaid",
    "failed",
    "cancelled",
    "cod_pending",
]);

const resolvePaymentStatusLabel = (payment = {}, fallbackStatus = null) => {
    const status = payment?.status ?? fallbackStatus;

    if (status === null || status === undefined) {
        return "";
    }

    if (status === 0) {
        return "Paid";
    }

    const normalized = String(status).trim();
    if (!normalized) {
        return "";
    }

    if (normalized === "0" || normalized === "00") {
        return "Paid";
    }

    const key = normalized.toLowerCase();

    if (PAID_PAYMENT_STATUSES.has(key)) {
        return "Paid";
    }

    if (UNPAID_PAYMENT_STATUSES.has(key)) {
        return "Unpaid";
    }

    return normalized.replace(/_/g, " ");
};

const normalizeOrderStatus = (status) => {
    const normalized = String(status ?? "")
        .trim()
        .toLowerCase();
    return normalized === "in_delivery" ? "delivering" : normalized;
};

const transformLegacyOrder = (order) => {
    if (!order) {
        return null;
    }

    const pricing = {
        subtotal: order.subtotal ?? 0,
        subtotal_display: order.subtotal_display ?? String(order.subtotal ?? ""),
        tax_total: 0,
        tax_total_display: "0",
        discount_total: order.discountTotal ?? 0,
        discount_total_display: order.discount_total_display ?? String(order.discountTotal ?? 0),
        shipping_total: order.shippingTotal ?? 0,
        shipping_total_display: order.shipping_total_display ?? String(order.shippingTotal ?? 0),
        total: order.total ?? 0,
        total_display: order.total_display ?? String(order.total ?? 0),
    };

    return {
        checkout_number: order.sellerOrderNumber,
        status: order.status,
        currency: order.currency,
        customer: order.customer ?? {
            name: order.customer?.name ?? "",
            phone: order.customer?.phone ?? "",
            email: order.customer?.email ?? "",
        },
        shipping_address: order.shippingAddress ?? "",
        payment: {
            method: order.paymentMethod ?? null,
            status: order.paymentStatus ?? null,
        },
        pricing,
        seller_orders: [order],
    };
};

export default function CheckoutStatus() {
    const { url, props } = usePage();
    const [checkoutData, setCheckoutData] = useState(null);
    const [loadingOrder, setLoadingOrder] = useState(false);
    const [orderError, setOrderError] = useState(null);
    const { t } = useI18n();
    const isAuthenticated = Boolean(props?.auth?.user);
    const formattedCustomerPhone = useMemo(() => {
        if (!checkoutData?.customer?.phone) {
            return "";
        }

        return formatPhoneNumber(
            checkoutData.customer.phone,
            checkoutData.customer.phone_country_code ?? DEFAULT_DIAL_CODE
        );
    }, [checkoutData]);
    const paymentMethodLabel = useMemo(
        () => resolvePaymentMethodLabel(checkoutData?.payment),
        [checkoutData]
    );
    const paymentStatusLabel = useMemo(
        () => resolvePaymentStatusLabel(checkoutData?.payment, checkoutData?.payment_status),
        [checkoutData]
    );
    const isReactNativeWebView = useMemo(
        () => typeof window !== "undefined" && !!window.ReactNativeWebView,
        []
    );

    const { checkoutNumber, legacyOrderNumber } = useMemo(() => {
        const queryString = (() => {
            if (url.includes("?")) {
                return url.split("?")[1];
            }

            if (typeof window !== "undefined") {
                return window.location.search.slice(1);
            }

            return "";
        })();

        if (!queryString) {
            return { checkoutNumber: null, legacyOrderNumber: null };
        }

        const params = new URLSearchParams(queryString);

        return {
            checkoutNumber: params.get("checkout"),
            legacyOrderNumber: params.get("order"),
        };
    }, [url]);

    useEffect(() => {
        cartStore.actions.hydrate({ force: true }).catch(() => {});
    }, []);

    useEffect(() => {
        if (!checkoutNumber && !legacyOrderNumber) {
            setOrderError(t("orderStatus.errors.missingOrder", "Order reference not found."));
            return;
        }

        setLoadingOrder(true);
        const fetcher = checkoutNumber
            ? checkoutService.find(checkoutNumber)
            : orderService.find(legacyOrderNumber).then(transformLegacyOrder);

        fetcher
            .then((data) => {
                setCheckoutData(data);
                setOrderError(null);
            })
            .catch(() => {
                setOrderError(
                    t("orderStatus.errors.loadFailed", "Unable to load your order details.")
                );
            })
            .finally(() => {
                setLoadingOrder(false);
            });
    }, [checkoutNumber, legacyOrderNumber, t]);

    useEffect(() => {
        if (typeof window === "undefined") return;

        const mediaQuery = window.matchMedia("(max-width: 1023px)");
        const notifySticky = (isVisible) => {
            window.dispatchEvent(
                new CustomEvent("product-sticky-visibility", {
                    detail: Boolean(isVisible),
                })
            );
        };
        const handleChange = (event) => {
            notifySticky(event.matches);
        };

        notifySticky(mediaQuery.matches);
        mediaQuery.addEventListener("change", handleChange);

        return () => {
            mediaQuery.removeEventListener("change", handleChange);
            notifySticky(false);
        };
    }, []);

    const groupedSummary = useMemo(() => {
        if (!checkoutData?.seller_orders) {
            return [];
        }

        return (checkoutData.seller_orders ?? []).map((sellerOrder) => ({
            id: sellerOrder.id ?? sellerOrder.sellerOrderNumber,
            vendor: sellerOrder.seller?.name ?? "Metmall",
            vendorLogo: sellerOrder.seller?.image_url ?? sellerOrder.seller?.logo_url ?? null,
            rating: "4.8",
            reviews: 0,
            items: (sellerOrder.items ?? []).map((item) => ({
                id: item.id,
                name:
                    item.product_name ??
                    item.product?.name ??
                    item.variant?.name ??
                    item.name ??
                    "",
                variantLabel: item.variant?.label ?? item.variant_label ?? null,
                image: item.variant?.image ?? item.image ?? item.product?.image,
                quantity: item.quantity,
                lineTotalDisplay:
                    item.line_total_display ?? item.lineTotalDisplay ?? item.price_display ?? "",
            })),
        }));
    }, [checkoutData]);

    const pricing = checkoutData?.pricing ?? {};
    const subtotalDisplay = pricing.subtotal_display ?? "";
    const discountDisplay = pricing.discount_total_display ?? "";
    const shippingDisplay = pricing.shipping_total_display ?? "";
    const totalDisplay = pricing.total_display ?? "";
    const referenceNumber = useMemo(() => {
        const orders = checkoutData?.seller_orders;
        if (!orders?.length) return "—";

        return orders.map((order) => order.sellerOrderNumber).join(", ");
    }, [checkoutData?.seller_orders]);
    const resolvedOrderStatus = useMemo(() => {
        const orders = Array.isArray(checkoutData?.seller_orders) ? checkoutData.seller_orders : [];
        const matchingOrder = orders.find((order) => {
            const normalizedStatus = normalizeOrderStatus(order?.status);
            return ordersTabStatuses.has(normalizedStatus);
        });

        if (!matchingOrder) {
            return null;
        }

        const normalizedStatus = normalizeOrderStatus(matchingOrder.status);
        return ordersTabStatuses.has(normalizedStatus) ? normalizedStatus : null;
    }, [checkoutData?.seller_orders]);
    const accountOrdersUrl = useMemo(() => {
        if (!resolvedOrderStatus) {
            return "/account/orders";
        }

        const query = new URLSearchParams({ status: resolvedOrderStatus });
        return `/account/orders?${query.toString()}`;
    }, [resolvedOrderStatus]);
    const loginRedirectHref = useMemo(() => {
        if (typeof route === "function") {
            return route("login", { redirect: "home" });
        }

        return "/login?redirect=home";
    }, []);
    const pageTitle = t("orderStatus.pageTitle", "Order Status");
    const layoutTitle = t("orderStatus.layoutTitle", "Order status");

    return (
        <>
            <Head title={pageTitle} />
            <StorefrontLayout
                title={layoutTitle}
                wrapperClassName="bg-white text-dark"
                footerClassName="pb-[70px] lg:pb-0"
                footerNewsletterClassName={`${isReactNativeWebView ? "pb-[100px]" : ""}`}
                headerProps={{ authLinks: { login: loginRedirectHref } }}
            >
                <main className="mx-auto flex w-full max-w-[1320px] flex-col bg-white gap-6 px-4 pb-10 pt-8 lg:flex-row lg:items-start lg:gap-10 lg:px-6 lg:pb-20 lg:pt-10">
                    <section className="flex-1 space-y-8">
                        <div
                            className="flex flex-col items-center gap-5 bg-white px-4 py-8 text-center lg:h-[348px] lg:justify-center lg:px-6 lg:py-0"
                            style={{
                                backgroundImage: `url(${successBg})`,
                                backgroundRepeat: "no-repeat",
                                backgroundPosition: "center",
                                backgroundSize: "cover",
                            }}
                        >
                            <img
                                src={tickSuccessful}
                                alt={t("orderStatus.hero.alt", "Order placed successfully")}
                                className="h-[60px] w-[60px] object-contain lg:h-[70px] lg:w-[70px]"
                            />
                            <div>
                                <h1 className="font-sans text-[15px] leading-[120%] tracking-normal font-medium text-[#820014] text-center lg:text-[16px]">
                                    {t(
                                        "orderStatus.hero.title",
                                        "Your order is successfully placed"
                                    )}
                                </h1>
                                <p className="text-[13px] text-[#808080] lg:text-sm">
                                    {t(
                                        "orderStatus.hero.subtitle",
                                        "Thank you for purchasing our products!"
                                    )}
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6 rounded-[28px]  bg-white">
                            {orderError ? (
                                <p className="rounded-2xl border border-[#FFC9C9] bg-[#FFF4F4] px-5 py-3 text-sm text-[#A8071A]">
                                    {orderError}
                                </p>
                            ) : null}
                            {loadingOrder && !checkoutData ? (
                                <p className="rounded-2xl border border-dashed border-[#E6E6E6] px-5 py-3 text-sm text-[#808080]">
                                    {t("orderStatus.loading", "Loading order details...")}
                                </p>
                            ) : null}
                            <section className="relative rounded-2xl border-2 border-dashed border-[#820014] bg-white p-4 sm:p-6 lg:p-8">
                                <h3 className="absolute -top-2 left-3 bg-white px-2 font-sans text-[14px] font-medium uppercase tracking-wide text-[#820014] lg:-top-3 lg:left-4 lg:px-3 lg:text-base">
                                    {t("orderStatus.customerInfo.title", "Customer Information")}
                                </h3>
                                <div className="mt-3 grid grid-cols-1 gap-3 lg:mt-2 lg:gap-4 text-sm">
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t("orderStatus.customerInfo.fullName", "Full name:")}
                                        </span>{" "}
                                        <span className="font-medium text-dark">
                                            {checkoutData?.customer?.name ?? "—"}
                                        </span>
                                    </p>
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t("orderStatus.customerInfo.phone", "Phone:")}
                                        </span>{" "}
                                        <span className="font-medium text-dark">
                                            {formattedCustomerPhone || "—"}
                                        </span>
                                    </p>
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t("orderStatus.customerInfo.email", "Email:")}
                                        </span>{" "}
                                        <span className="font-medium text-dark">
                                            {checkoutData?.customer?.email ?? "—"}
                                        </span>
                                    </p>
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t(
                                                "orderStatus.customerInfo.address",
                                                "Shipping address:"
                                            )}
                                        </span>{" "}
                                        <span className="font-medium text-dark">
                                            {checkoutData?.shipping_address ?? "—"}
                                        </span>
                                    </p>
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t(
                                                "orderStatus.customerInfo.paymentMethodLabel",
                                                "Payment method:"
                                            )}
                                        </span>{" "}
                                        <span className="font-medium text-dark">
                                            {paymentMethodLabel ||
                                                t(
                                                    "orderStatus.customerInfo.paymentMethod",
                                                    "Cash on Delivery"
                                                )}
                                        </span>
                                    </p>
                                    <p className="text-[#808080]">
                                        <span className="font-normal lg:font-medium">
                                            {t(
                                                "orderStatus.customerInfo.paymentStatusLabel",
                                                "Payment status:"
                                            )}
                                        </span>{" "}
                                        <span className="inline-flex items-center rounded-full bg-[#F2F2F2] px-2.5 py-1.5 text-[14px] font-medium text-[#808080]">
                                            {paymentStatusLabel ||
                                                t("orderStatus.paymentStatus.pending", "Pending")}
                                        </span>
                                    </p>
                                </div>
                            </section>

                            {/* <section className="space-y-4 rounded-2xl bg-[#FFF5F5] px-5 py-5 lg:py-6">
                                <div className="flex items-center gap-3 text-base font-medium text-[#D71E28]">
                                    {t("orderStatus.paymentProof.title", "Payment Proof")}
                                </div>
                                <p className="text-sm text-[#808080]">
                                    {t(
                                        "orderStatus.paymentProof.description",
                                        "For expedited processing, kindly upload a copy of your payment proof:"
                                    )}
                                </p>
                                <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
                                    <input
                                        id="payment-proof"
                                        type="file"
                                        accept=".jpg,.jpeg,.png,.pdf"
                                        className="hidden"
                                        onChange={(e) => {
                                            const f = e.target.files?.[0];
                                            setProofFileName(f ? f.name : "");
                                        }}
                                    />
                                    <label
                                        htmlFor="payment-proof"
                                        className="flex w-full flex-1 items-center overflow-hidden rounded-[10px] border border-gray-200 bg-white"
                                    >
                                        <span className="flex items-center gap-2 border-r border-gray-200 px-4 py-3 text-sm text-[#808080]">
                                            <svg
                                                xmlns="http://www.w3.org/2000/svg"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="#808080"
                                                strokeWidth="1.6"
                                                className="h-5 w-5"
                                            >
                                                <rect x="3" y="4" width="18" height="14" rx="2" />
                                                <path d="M8 13l2.5-3 2 2.5L15 10l3 4" />
                                            </svg>
                                            {t("orderStatus.paymentProof.choose", "Choose file")}
                                        </span>
                                        <span className="flex-1 truncate px-4 py-3 text-sm text-dark">
                                            {proofFileName || "payment.png"}
                                        </span>
                                    </label>
                                    <button
                                        type="button"
                                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D71E28] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b5151f]"
                                        onClick={() => {
                                            const input = document.getElementById("payment-proof");
                                            if (input) input.click();
                                        }}
                                    >
                                        <svg
                                            xmlns="http://www.w3.org/2000/svg"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="1.6"
                                            className="h-5 w-5"
                                        >
                                            <path d="M12 16V4" strokeLinecap="round" />
                                            <path
                                                d="M7 9l5-5 5 5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                            <path d="M5 20h14" strokeLinecap="round" />
                                        </svg>
                                        {t("orderStatus.paymentProof.upload", "Upload")}
                                    </button>
                                </div>
                                <p className="text-sm text-[#808080]">
                                    {t(
                                        "orderStatus.paymentProof.helpText",
                                        "You can upload the following file types: jpg, jpeg, png, pdf and max file size is 2MB."
                                    )}
                                </p>
                            </section> */}

                            <div className="hidden flex-col gap-3 sm:flex-row sm:items-center sm:justify-start lg:flex">
                                <Link
                                    href="/products"
                                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#D71E28] px-6 py-3 text-sm font-medium text-[#D71E28] transition hover:bg-[#fff5f5]"
                                >
                                    <img
                                        src={arrowLeftRed}
                                        alt=""
                                        aria-hidden
                                        className="h-5 w-5"
                                    />
                                    {t("orderStatus.buttons.continueShopping", "Continue Shopping")}
                                </Link>
                                {isAuthenticated ? (
                                    <Link
                                        href={accountOrdersUrl}
                                        className="inline-flex items-center justify-center gap-2 rounded-full bg-[#D71E28] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b5151f]"
                                    >
                                        {t("orderStatus.buttons.viewOrder", "View Order")}
                                        <img
                                            src={rightArrow}
                                            alt=""
                                            aria-hidden
                                            className="h-5 w-5"
                                        />
                                    </Link>
                                ) : null}
                            </div>
                        </div>
                    </section>

                    <aside className="w-full max-w-md space-y-6">
                        <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-4 space-y-5 opacity-100 lg:p-6 lg:space-y-6">
                            <h3 className="text-base font-medium text-dark lg:text-2xl">
                                {t("orderStatus.summary.heading", "Order number:")}{" "}
                                <span className="font-medium">{referenceNumber}</span>
                            </h3>
                            <div className="mt-3 space-y-4 lg:mt-4 lg:space-y-5">
                                {groupedSummary.length === 0 ? (
                                    <p className="text-sm text-[#808080]">
                                        {t(
                                            "orderStatus.summary.empty",
                                            "No items found for this order."
                                        )}
                                    </p>
                                ) : (
                                    groupedSummary.map((group) => {
                                        const vendorLogo = group.vendorLogo ?? group.logo ?? null;
                                        console.log("vendorLogo", groupedSummary);

                                        return (
                                            <div
                                                key={group.vendor}
                                                className="rounded-xl bg-white overflow-hidden"
                                            >
                                                <div className="rounded-t-[5px] bg-[#DDE8FF] px-4 py-3 opacity-100 lg:px-5">
                                                    <div className="flex items-start gap-3 text-gray-900 sm:items-center">
                                                        {vendorLogo ? (
                                                            <img
                                                                src={vendorLogo}
                                                                alt={`${group.vendor} logo`}
                                                                className="h-9 w-9 rounded-full object-cover bg-white shadow shrink-0"
                                                            />
                                                        ) : (
                                                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#1890FF] text-sm font-semibold text-white">
                                                                {group.vendor
                                                                    ?.slice(0, 2)
                                                                    ?.toUpperCase() ?? "MS"}
                                                            </div>
                                                        )}
                                                        <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                                                            <span className="truncate text-[14px] font-semibold text-dark sm:max-w-[140px] lg:max-w-[120px]">
                                                                {group.vendor}
                                                            </span>
                                                            <span className="hidden text-[#A3AED0] sm:inline">
                                                                •
                                                            </span>
                                                            <div className="flex items-center gap-2 text-xs text-[#5A5A5A] whitespace-nowrap">
                                                                <img
                                                                    src={starSvg}
                                                                    alt=""
                                                                    aria-hidden="true"
                                                                    className="h-4 w-4 sm:h-5 sm:w-5"
                                                                />
                                                                <span>{group.rating}</span>
                                                                <span className="text-[#A3AED0]">
                                                                    •
                                                                </span>
                                                                <span>
                                                                    {t(
                                                                        "orderStatus.summary.reviews",
                                                                        {
                                                                            fallback:
                                                                                "({{count}} Reviews)",
                                                                            values: {
                                                                                count:
                                                                                    group.reviews ??
                                                                                    0,
                                                                            },
                                                                        }
                                                                    )}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="py-3 space-y-4 lg:space-y-6">
                                                    {group.items.map((item) => (
                                                        <div
                                                            key={item.id}
                                                            className="flex items-start justify-between gap-3 lg:gap-4"
                                                        >
                                                            <div className="flex min-w-0 flex-1 items-start gap-3 lg:gap-4">
                                                                <div className="relative h-[82px] w-[82px] shrink-0 overflow-visible rounded-[6px] border-[0.5px] border-gray-200 bg-white lg:h-[107px] lg:w-[107px]">
                                                                    <img
                                                                        src={item.image}
                                                                        alt={item.name}
                                                                        className="h-full w-full rounded-[10px] object-cover"
                                                                    />
                                                                    <span className="absolute -top-2 -right-2 z-10 inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#FEE2E2] text-[11px] font-medium text-[#D71E28] ring-2 ring-white lg:h-6 lg:w-6 lg:text-[12px]">
                                                                        {item.quantity}
                                                                    </span>
                                                                </div>
                                                                <div className="min-w-0 pt-1 space-y-1">
                                                                    <p className="truncate text-[13px] font-medium text-[#1A1A1A] lg:text-sm">
                                                                        {item.name}
                                                                    </p>
                                                                    {item.variantLabel ? (
                                                                        <p className="truncate text-[12px] text-[#808080] lg:text-[13px]">
                                                                            {item.variantLabel}
                                                                        </p>
                                                                    ) : null}
                                                                </div>
                                                            </div>
                                                            <span className="text-[13px] font-medium text-[#1A1A1A] self-start mt-1 lg:text-sm">
                                                                {item.lineTotalDisplay ?? "—"}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        );
                                    })
                                )}
                            </div>

                            <div className="mt-4 space-y-2 text-[13px] text-[#5A5A5A] border-t border-[#E6E6E6] pt-3 lg:mt-6 lg:space-y-3 lg:text-sm">
                                <div className="flex items-center justify-between py-2">
                                    <span>{t("orderStatus.summary.subtotal", "Subtotal")}</span>
                                    <span className="font-medium text-dark">{subtotalDisplay}</span>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <span>{t("orderStatus.summary.discount", "Discount")}</span>
                                    <span className="font-medium text-[#1A1A1A]">
                                        {discountDisplay}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between py-2">
                                    <span>{t("orderStatus.summary.shipping", "Shipping fee")}</span>
                                    <span className="font-medium text-dark">{shippingDisplay}</span>
                                </div>
                                <div className="flex items-center justify-between py-3 border-t border-[#E6E6E6] text-sm font-medium text-dark lg:py-4 lg:text-base">
                                    <span>{t("orderStatus.summary.total", "Total")}</span>
                                    <span>{totalDisplay}</span>
                                </div>
                            </div>
                        </div>
                    </aside>
                </main>
                <div
                    className="fixed inset-x-0 bottom-0 z-20 shadow-[1px_0px_6px_0px_rgba(0,0,0,0.1)] bg-white px-4 pt-4 lg:hidden"
                    style={{ paddingBottom: "calc(env(safe-area-inset-bottom) + 2rem)" }}
                >
                    <div className="mx-auto flex w-full max-w-[520px] items-center gap-3">
                        <Link
                            href="/products"
                            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#D71E28] px-4 py-3 text-sm font-medium text-[#D71E28] whitespace-nowrap"
                        >
                            <img src={arrowLeftRed} alt="" aria-hidden className="h-5 w-5" />
                            {t("orderStatus.buttons.continueShopping", "Continue Shopping")}
                        </Link>
                        {isAuthenticated ? (
                            <Link
                                href={accountOrdersUrl}
                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#D71E28] px-4 py-3 text-sm font-medium text-white"
                            >
                                {t("orderStatus.buttons.viewOrder", "View Order")}
                                <img src={rightArrow} alt="" aria-hidden className="h-5 w-5" />
                            </Link>
                        ) : null}
                    </div>
                </div>
            </StorefrontLayout>
        </>
    );
}
