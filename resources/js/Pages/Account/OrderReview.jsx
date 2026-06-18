import { Head, Link, router, usePage } from "@inertiajs/react";
import { useCallback, useMemo } from "react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import OrderReviewForm from "@/Components/OrderReviewForm";
import { useI18n } from "@/Contexts/I18nContext";
import arrowLeft from "@/assets/icons/arrow-left.svg";
import Breadcrumb from "@/Components/Breadcrumb";
import homeIcon from "@/assets/icons/home.svg";

const buildBreadcrumbItems = (t, orderCode) => [
    {
        label: (
            <img
                src={homeIcon}
                alt={t?.("navigation.home", "Home") ?? "Home"}
                className="h-6 w-6"
            />
        ),
        href: "/",
    },
    {
        label: t?.("account.navigation.orders", "Orders") ?? "Orders",
        href: route("account.orders"),
    },
    {
        label: t?.("orders.details.title", "Order Details") ?? "Order Details",
        href: orderCode ? route("account.orders.show", orderCode) : null,
    },
    {
        label: (
            <p className="text-[#DB1A21]">
                {t?.("orders.review.breadcrumb", "Rate Product") ?? "Rate Product"}
            </p>
        ),
        href: null,
    },
];

const getFirstTextValue = (...candidates) => {
    for (const value of candidates) {
        if (typeof value === "string" || typeof value === "number") {
            const text = String(value).trim();
            if (text) {
                return text;
            }
        }
    }

    return "";
};

const mapReviewItem = (item = {}) => {
    const variant = item?.variant ?? {};
    const product = item?.product ?? {};
    const productName = getFirstTextValue(
        item?.product_name,
        product?.name,
        item?.name,
        variant?.name
    );
    const variantLabel = getFirstTextValue(
        item?.variant_label,
        variant?.label,
        variant?.name,
        item?.variant_name,
        item?.sku
    );

    return {
        id: item?.id ?? item?.productVariantId ?? item?.productId ?? item?.sku ?? null,
        name: productName,
        variant: variantLabel,
        image: variant?.image ?? item?.image ?? product?.image ?? "",
        product_id: item?.product_id ?? item?.productId ?? product?.id ?? null,
        product_variant_id:
            item?.product_variant_id ?? item?.productVariantId ?? variant?.id ?? null,
    };
};

const mapReviewOrder = (order = {}, fallbackCode = "") => {
    const rawNumber =
        order?.sellerOrderNumber ??
        order?.seller_order_number ??
        order?.orderNumber ??
        order?.code ??
        fallbackCode ??
        "";
    const sanitizedNumber = rawNumber ? String(rawNumber).replace(/^#/, "") : "";

    return {
        ...order,
        code: sanitizedNumber,
        orderNumber: sanitizedNumber ? `#${sanitizedNumber}` : "",
        items: (order?.items ?? []).map(mapReviewItem),
    };
};

export default function OrderReview({ order = {}, orderCode = "" }) {
    const { auth } = usePage().props;
    const { t } = useI18n();

    const normalizedOrder = useMemo(() => mapReviewOrder(order, orderCode), [order, orderCode]);
    const breadcrumbItems = useMemo(
        () => buildBreadcrumbItems(t, normalizedOrder.code),
        [t, normalizedOrder.code]
    );
    const pageTitle = t("orders.review.pageTitle", "Rate Product");
    const headTitle = normalizedOrder.orderNumber
        ? `${t("orders.review.breadcrumb", "Rate Product")} ${normalizedOrder.orderNumber}`
        : t("orders.review.breadcrumb", "Rate Product");

    const navigateBack = useCallback(() => {
        if (typeof window !== "undefined" && window.history.length > 1) {
            window.history.back();
            return;
        }

        if (normalizedOrder.code) {
            router.visit(route("account.orders.show", normalizedOrder.code));
            return;
        }

        router.visit(route("account.orders"));
    }, [normalizedOrder.code]);

    const handleSubmitted = useCallback(() => {
        if (normalizedOrder.code) {
            router.visit(route("account.orders.show", normalizedOrder.code));
            return;
        }

        router.visit(route("account.orders"));
    }, [normalizedOrder.code]);

    return (
        <StorefrontLayout headerProps={{ user: auth?.user }} contentClassName="bg-white/40">
            <Head title={headTitle} />
            <div className="flex items-center justify-between p-4 lg:hidden">
                <Link
                    href={route("account.orders")}
                    aria-label={t("orders.details.backToOrdersAria", "Back to account orders")}
                >
                    <img src={arrowLeft} alt="" className="h-6 w-6" />
                </Link>
                <h2 className="text-base font-medium text-gray-900">{pageTitle}</h2>
                <span className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="hidden flex-wrap items-center justify-between gap-3 bg-[#FFFFFF] sm:flex">
                <nav className="mx-auto flex w-full max-w-[1320px] items-center gap-3 px-4 py-[26px]">
                    <Breadcrumb items={breadcrumbItems} className="px-4 text-base" />
                </nav>
            </div>
            <main className="mx-auto w-full px-4 pb-6 lg:pb-10 lg:pt-[38px]">
                <div className="mx-auto flex w-full flex-col items-center gap-6">
                    <OrderReviewForm
                        items={normalizedOrder.items}
                        order={normalizedOrder}
                        onCancel={navigateBack}
                        onSubmitted={handleSubmitted}
                    />
                </div>
            </main>
        </StorefrontLayout>
    );
}
