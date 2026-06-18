import { Link, router } from "@inertiajs/react";
import storeIcon from "@/assets/icons/store.svg";
import viewDetail from "@/assets/icons/view-detail.svg";
import chevronDown from "@/assets/icons/chevron-down.svg";
import { useI18n } from "@/Contexts/I18nContext";
import { OrderActionButton } from "@/Components/OrderActionButton";
import { orderActionTranslationKeys, statusThemes } from "../constants";
import { copyToClipboard } from "@/utils/clipboard";
import noResultFoundImg from "@/assets/images/no-result-found.png";

const formatCurrency = (value) => (value == null ? "" : String(value));

const getItemPrice = (item) => item?.final_price ?? item?.price ?? 0;

const getItemPriceDisplay = (item) =>
    item?.final_price_display ?? item?.price_display ?? formatCurrency(getItemPrice(item));

const getItemOldPriceDisplay = (item) => {
    if (item?.oldPriceDisplay) {
        return item.oldPriceDisplay;
    }

    if (item?.old_price_display) {
        return item.old_price_display;
    }

    if (item?.oldPrice != null) {
        return formatCurrency(item.oldPrice);
    }

    return "";
};

const getOrderTotal = (order) => {
    if (order?.total_display || order?.totalDisplay) {
        return order.total_display ?? order.totalDisplay;
    }

    if (typeof order.total === "number") {
        return order.total;
    }

    return order.items.reduce((sum, item) => sum + getItemPrice(item) * item.quantity, 0);
};

const getOrderActions = (order) => {
    const baseActions = order.actions ?? [];
    const isRated = order.is_rated ?? false;
    const sanitizedActions = isRated
        ? baseActions.filter((action) => action.label !== "Rate")
        : baseActions;

    if (!order.is_received || order.status !== "completed") {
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

const resolveVariantLabel = (name, variant) => {
    const variantText = String(variant ?? "").trim();
    const nameText = String(name ?? "").trim();

    if (!variantText) {
        return "";
    }

    if (nameText && variantText.toLowerCase() === nameText.toLowerCase()) {
        return "";
    }

    return variantText;
};

const StatusBadge = ({ status, className = "" }) => {
    const { t } = useI18n();
    const theme = statusThemes[status];

    if (!theme) {
        return null;
    }

    const label = t(theme.labelKey ?? theme.label);

    return (
        <span
            className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium whitespace-nowrap ${theme.badgeClass} ${className}`}
        >
            {label}
        </span>
    );
};

const OrderItem = ({ item }) => {
    const priceDisplay = getItemPriceDisplay(item);
    const oldPriceDisplay = getItemOldPriceDisplay(item);
    const variantLabel = resolveVariantLabel(item.name, item.variant);

    return (
        <div
            className="
                flex gap-3 py-3 border-b border-gray-50 last:border-none
                sm:grid sm:grid-cols-[80px_1fr_250px_100px] sm:items-center sm:gap-4
            "
        >
            <div className="h-[72px] w-[72px] rounded-[6px] border border-[#F2F2F2] overflow-hidden bg-gray-50 sm:h-20 sm:w-20">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </div>

            <div className="flex flex-col min-w-0">
                <p className="truncate text-xs font-normal text-gray-900 sm:text-base">
                    {item.name}
                </p>
                {variantLabel && (
                    <p className="mt-1 text-[10px] text-gray-500 sm:text-sm">{variantLabel}</p>
                )}

                <div className="mt-2 flex items-baseline gap-2 sm:hidden">
                    {oldPriceDisplay && (
                        <span className="text-[10px] text-gray-400 line-through">
                            {oldPriceDisplay}
                        </span>
                    )}
                    <span className="text-xs font-medium text-gray-900">{priceDisplay}</span>
                </div>
            </div>

            <div className="ml-auto flex items-center text-[10px] font-normal text-[#1A1A1A] sm:hidden">
                ×{item.quantity}
            </div>

            <div className="hidden sm:flex gap-2 justify-start items-center">
                <span className="text-base font-medium text-gray-900">{priceDisplay}</span>
                {oldPriceDisplay && (
                    <span className="text-sm text-gray-400 line-through">{oldPriceDisplay}</span>
                )}
            </div>

            <div className="hidden sm:flex justify-start items-center text-sm font-normal text-[#1A1A1A]">
                ×{item.quantity}
            </div>
        </div>
    );
};

const OrderCard = ({ order, onRate, onMarkReceived, onTrackOrder, onCancelOrder }) => {
    const { t } = useI18n();
    const totalLabel = t("orders.labels.total");
    const storeAlt = t("common.store", "Store");
    const orderDetailsAlt = t("orders.details.iconAlt", "Order Details");
    const viewMoreLabel = t("orders.list.viewMore", "View more");
    const underConstructionLabel = t("orders.list.underConstruction", "Under construction");
    const translateActionLabel = (action) => {
        const translationKey =
            action.labelKey ?? orderActionTranslationKeys[action.label] ?? undefined;
        const translated = translationKey ? t(translationKey) : action.label;
        if (translated && translated !== translationKey) {
            return translated;
        }

        return action.label;
    };
    const actions = getOrderActions(order);
    const handleCopyOrderNumber = () => {
        const orderNumber = order.code ?? order.orderNumber?.replace("#", "") ?? "";
        copyToClipboard(orderNumber);
    };

    return (
        <article className="rounded-[10px] border border-gray-100 bg-white p-0 sm:p-6 shadow-[0_1px_6px_0px_#0000001A] hover:shadow-md">
            <div className="flex items-center justify-between gap-2 p-3 border-b border-gray-100 sm:hidden">
                <div className="flex min-w-0 items-center gap-2">
                    <img src={storeIcon} alt={storeAlt} className="h-3.5 w-3.5" />
                    <p className="flex-1 truncate text-xs font-medium text-gray-900">
                        {order.vendor}
                    </p>
                </div>
                <StatusBadge status={order.status} className="px-2 py-0.5 text-[10px]" />
            </div>

            <div className="hidden sm:flex sm:flex-row sm:items-start sm:justify-between sm:gap-4 sm:pb-4 sm:border-gray-100">
                <div className="flex min-w-0 items-center gap-2">
                    <img src={storeIcon} alt={storeAlt} className="w-4 h-4" />
                    <p className="flex-1 truncate text-base font-medium text-gray-900">
                        {order.vendor}
                    </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-sm sm:text-right">
                    <StatusBadge status={order.status} />
                    <div className="flex items-center gap-1">
                        <span className="text-xs font-normal text-[#820014] sm:text-sm">
                            {order.orderNumber}
                        </span>
                        <button
                            type="button"
                            onClick={handleCopyOrderNumber}
                            className="inline-flex items-center text-gray-500 transition hover:text-[#D71E28]"
                        >
                            <img
                                src={viewDetail}
                                alt={orderDetailsAlt}
                                className="w-4 h-4 sm:w-5 sm:h-5"
                            />
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-3 px-3 space-y-3 sm:px-0 sm:mt-4">
                <Link href={route("account.orders.show", order.code)}>
                    {order.items.map((item) => (
                        <OrderItem key={item.id} item={item} />
                    ))}
                </Link>
            </div>

            {order.items.length > 2 && (
                <div className="flex items-center justify-center gap-1 pt-2 text-[10px] text-gray-400 sm:hidden">
                    {viewMoreLabel}
                    <img src={chevronDown} alt={viewMoreLabel} className="h-3 w-3" />
                </div>
            )}

            <div className="flex items-center justify-end gap-2 p-3 text-xs border-b sm:hidden">
                <span className="font-semibold text-gray-400">{totalLabel}:</span>
                <span className="font-semibold text-secondary">
                    {formatCurrency(getOrderTotal(order))}
                </span>
            </div>

            <div className="mt-0 sm:border-t border-gray-100 pt-3 sm:mt-4 sm:pt-4">
                <div className="flex flex-wrap gap-2 p-3 sm:p-0 sm:mt-0 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex gap-2">
                        {actions.map((action) => (
                            <OrderActionButton
                                key={action.label}
                                label={translateActionLabel(action)}
                                variant={action.variant}
                                iconKey={action.label}
                                className="px-3 py-2 text-xs sm:px-4 sm:py-2 sm:text-sm whitespace-nowrap"
                                onClick={
                                    action.label === "Rate"
                                        ? () => onRate?.(order)
                                        : action.label === "Mark as Received"
                                            ? () => onMarkReceived?.(order)
                                            : action.label === "Track Order"
                                                ? () => onTrackOrder?.(order)
                                                : action.label === "Return Product(s)"
                                                    ? () => {
                                                        if (typeof window !== "undefined") {
                                                            window.location.href = "/products";
                                                        }
                                                    }
                                                    : action.label === "Cancel Order" ? () => onCancelOrder?.(order)
                                                        : [
                                                            "Pay Now",
                                                            "Contact Seller",
                                                            "Buy Again",
                                                        ].includes(action.label)
                                                            ? () => alert(underConstructionLabel)
                                                            : undefined
                                }
                            />
                        ))}
                    </div>

                    <div className="hidden sm:flex flex-col sm:flex-row sm:items-center sm:gap-3 text-left sm:text-right">
                        <p className="text-xs sm:text-sm font-medium text-[#808080]">
                            {totalLabel}:
                        </p>
                        <p className="text-base sm:text-lg font-semibold text-secondary">
                            {formatCurrency(getOrderTotal(order))}
                        </p>
                    </div>
                </div>
            </div>
        </article>
    );
};

export default function OrderList({ orders, onMarkReceived, onTrackOrder, onCancelOrder }) {
    const { t } = useI18n();
    const noOrdersTitle = t("orders.list.empty.title", "No orders found.");
    const noOrdersImageAlt = t("orders.list.empty.imageAlt", "No results");

    const handleRate = (order) => {
        const orderCode =
            order?.code ??
            (order?.orderNumber ? String(order.orderNumber).replace(/^#/, "") : "") ??
            "";

        if (!orderCode) {
            return;
        }

        router.visit(route("account.orders.review", orderCode));
    };

    if (!orders.length) {
        return (
            <section className="rounded-md border border-gray-100 bg-white py-12 text-center text-gray-500">
                <div className="flex flex-col items-center justify-center p-6 text-gray-500 text-sm">
                    <img
                        src={noResultFoundImg}
                        alt={noOrdersImageAlt}
                        className="mb-4 w-32 opacity-70"
                    />
                    <p>{noOrdersTitle}</p>
                </div>
            </section>
        );
    }

    return (
        <section className="space-y-4 sm:space-y-6">
            {orders.map((order) => (
                <OrderCard
                    key={order.code}
                    order={order}
                    onRate={handleRate}
                    onMarkReceived={onMarkReceived}
                    onTrackOrder={onTrackOrder}
                    onCancelOrder={onCancelOrder}
                />
            ))}
        </section>
    );
}
