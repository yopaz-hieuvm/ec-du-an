import { useMemo } from "react";
import { Head } from "@inertiajs/react";
import OrderTrackingBanner from "@/Components/OrderTrackingBanner";
import noResultFoundIcon from "@/assets/icons/no-result-found.svg";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import arrowIcon from "@/images/arrow.svg";
import truckIcon from "@/images/truck.svg";
import {
    PROGRESS_TEMPLATE,
    formatOrderCode,
    formatPlacedAt,
    formatDateParts,
    formatShortDate,
    getStatusColor,
    copyToClipboard,
    normalizeStatus,
    getTimelineIcon,
    formatCurrencyWithValue,
} from "./trackUtils";
import orderTrackingBackground from "@/images/home/tracking-order/order-tracking.png";
import viewDetail from "@/assets/icons/view-detail.svg";
import { useI18n } from "@/Contexts/I18nContext";
import ProgressSteps from "@/Components/Orders/ProgressSteps";

const STATUS_TO_INDEX = {
    ordered: 0,
    placed: 0,
    waiting_payment: 0,
    waiting_confirmation: 0,
    packaging: 1,
    in_delivery: 2,
    delivering: 2,
    delivery_in_progress: 2,
    shipped: 2,
    completed: 3,
    delivered: 3,
    returned: 3,
};

const TimelineEntry = ({ entry, index, total, language }) => {
    const isLatest = index === total - 1;
    const { t } = useI18n();

    const rawStatus = entry.status ?? entry.label ?? "";
    const normalized = normalizeStatus(rawStatus);

    const { dateLabel, timeLabel } = formatDateParts(entry.happenedAt, language);

    const icon = getTimelineIcon({ normalized, isLatest });

    const labelClass = [
        "text-sm",
        isLatest ? "font-medium" : "font-normal",
        normalized === "delivered" && isLatest
            ? "text-[#389E0D]"
            : isLatest
              ? "text-[#1A1A1A]"
              : "text-gray-900",
    ].join(" ");

    const translatedLabel = normalized
        ? t(
              `orderTrackingPage.statuses.${normalized}`,
              entry.label ?? rawStatus ?? entry.status ?? ""
          )
        : (entry.label ?? rawStatus ?? entry.status ?? "");

    return (
        <li className="relative pl-10">
            {index !== total - 1 && (
                <span className="absolute left-[9px] top-[29px] bottom-0 h-4/5 w-[2px] bg-gray-200" />
            )}

            <span className="absolute left-0 top-1 flex h-5 w-5 items-center justify-center">
                {icon.type === "image" && (
                    <img
                        src={icon.src}
                        className={`${
                            icon.size === "sm" ? "h-4 w-4" : "h-5 w-5"
                        } ${isLatest ? "opacity-100" : "opacity-70"}`}
                    />
                )}
                {icon.type === "dot" && (
                    <span
                        className={`ml-[2px] block h-3 w-3 rounded-full ${
                            isLatest ? "bg-[#389E0D]" : "bg-gray-300"
                        }`}
                    />
                )}
            </span>

            <p className={labelClass}>{translatedLabel}</p>

            <p className="mt-1 text-xs text-gray-500">
                {dateLabel}
                {timeLabel && `, ${timeLabel}`}
            </p>
        </li>
    );
};

const TrackingTimeline = ({ timeline, carrier, trackingNumber }) => {
    const { t, language } = useI18n();
    const hasEntries = Array.isArray(timeline) && timeline.length > 0;
    const heading = t("orderTrackingPage.timeline.heading", {
        fallback: "Tracking Timeline",
    });
    const emptyMessage = t("orderTrackingPage.timeline.emptyState", {
        fallback: "Tracking updates will appear here once the package is handed to the carrier.",
    });

    return (
        <div className="mt-5 p-0 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h3 className="text-sm uppercase font-semibold text-[#1A1A1A] sm:text-lg">
                    {heading}
                </h3>
                {(carrier || trackingNumber) && (
                    <div className="flex flex-wrap items-center gap-2 text-sm text-gray-700">
                        <img
                            src={truckIcon}
                            alt={t("orderTrackingPage.timeline.carrierIcon", {
                                fallback: "Carrier icon",
                            })}
                            className="h-4 w-4"
                        />

                        {carrier ? (
                            <span className="text-sm font-medium text-[#1A1A1A]">{carrier}</span>
                        ) : null}
                        {carrier && trackingNumber ? (
                            <span className="text-gray-400">-</span>
                        ) : null}
                        {trackingNumber ? (
                            <span className="font-normal text-sm text-gray-900">
                                {trackingNumber}
                            </span>
                        ) : null}
                        {trackingNumber ? (
                            <button
                                type="button"
                                className="text-xs font-semibold uppercase tracking-wide text-[#DB1A21]"
                                onClick={() => copyToClipboard(trackingNumber)}
                            >
                                <img
                                    src={viewDetail}
                                    alt={t("orderTrackingPage.timeline.copyIcon", {
                                        fallback: "Copy",
                                    })}
                                    className="h-4 w-4 cursor-pointer opacity-60 hover:opacity-100"
                                />
                            </button>
                        ) : null}
                    </div>
                )}
            </div>

            {hasEntries ? (
                <ul className="mt-4 space-y-5 sm:mt-6 sm:space-y-6">
                    {timeline.map((entry, index) => (
                        <TimelineEntry
                            key={`${entry.id}-${entry.happenedAt}`}
                            entry={entry}
                            index={index}
                            total={timeline.length}
                            language={language}
                        />
                    ))}
                </ul>
            ) : (
                <p className="mt-4 text-sm text-gray-500">{emptyMessage}</p>
            )}
        </div>
    );
};

const OrderSummary = ({ order }) => {
    const { t, language } = useI18n();
    const orderNumber = formatOrderCode(order?.orderNumber);
    const orderDetailsUrl = order?.orderNumber
        ? `/account/orders/${order.orderNumber}`
        : "/account/orders";
    const itemsCount =
        typeof order?.itemsCount === "number"
            ? order.itemsCount
            : (order?.items ?? []).reduce((sum, item) => sum + (item.quantity ?? 0), 0);
    const productsLabel =
        itemsCount > 0
            ? t("orderTrackingPage.summary.productCount", { count: itemsCount })
            : t("orderTrackingPage.summary.noProducts");
    const placedAtParts = formatPlacedAt(order?.placedAt, language);
    const placedAtLabel =
        placedAtParts?.dateLabel && placedAtParts?.timeLabel
            ? t("orderTrackingPage.summary.orderPlacedIn", {
                  date: placedAtParts.dateLabel,
                  time: placedAtParts.timeLabel,
                  fallback: `Order placed in ${placedAtParts.dateLabel} at ${placedAtParts.timeLabel}`,
              })
            : t("orderTrackingPage.summary.orderDatePending", "Order date pending");
    const viewDetailsLabel = t("orderTrackingPage.summary.viewDetails", "View order details");
    const orderLabel = orderNumber ?? t("orderTrackingPage.summary.orderFallback", "Order");

    return (
        <div className="rounded-[12px] border border-[#FFF566] bg-[#FEFFE6] px-4 py-4 shadow-sm sm:px-6 sm:py-5">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-3">
                        <p className="text-base font-medium text-[#A8071A] sm:text-xl">
                            {orderLabel}
                        </p>
                        <span className="text-xs font-normal text-[#4D4D4D] sm:hidden">
                            {productsLabel}
                        </span>
                    </div>
                    <p className="text-xs font-normal text-[#4D4D4D] sm:hidden">{placedAtLabel}</p>
                    <p className="mt-1 hidden text-sm font-normal text-[#4D4D4D] sm:block">
                        {productsLabel} • {placedAtLabel}
                    </p>
                    <a
                        href={orderDetailsUrl}
                        className="mt-2 hidden items-center text-sm text-[#2F54EB] sm:inline-flex"
                    >
                        {viewDetailsLabel}
                        <img src={arrowIcon} alt="Arrow right" className="h-4 w-4" />
                    </a>
                </div>
                <p className="text-xl font-semibold text-[#DB1A21] sm:text-2xl">
                    {order?.total != null
                        ? formatCurrencyWithValue(order.displayTotalAmount, order.displayCurrency)
                        : "--"}
                </p>
                <a
                    href={orderDetailsUrl}
                    className="inline-flex items-center text-xs text-[#2F54EB] sm:hidden"
                >
                    {viewDetailsLabel}
                    <img src={arrowIcon} alt="Arrow right" className="h-4 w-4" />
                </a>
            </div>
        </div>
    );
};

const OrderStatusHeading = ({ status, estimateDeliveryDate, statusLabel }) => {
    const { t, language } = useI18n();

    const normalizedStatus = normalizeStatus(statusLabel ?? status ?? "");
    const displayLabel = normalizedStatus
        ? t(`orderTrackingPage.statuses.${normalizedStatus}`, statusLabel ?? status ?? "")
        : (statusLabel ?? status ?? t("orderTrackingPage.status.estimateMissing", "N/A"));
    const statusColor = getStatusColor(status);
    const showEstimate = status !== "completed";
    const formattedEstimate = formatShortDate(estimateDeliveryDate, language);
    const estimateDisplay =
        formattedEstimate ??
        estimateDeliveryDate ??
        t("orderTrackingPage.status.estimateMissing", "N/A");

    return (
        <div className="flex flex-col items-center gap-2">
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-[#1A1A1A] sm:text-lg">
                    {t("orderTrackingPage.status.heading", "Order status:")}
                </span>
                <span
                    className="text-base font-semibold uppercase sm:text-xl"
                    style={{ color: statusColor }}
                >
                    {displayLabel}
                </span>
            </div>
            {showEstimate && (
                <div className="flex items-center gap-2 text-xs font-medium text-[#666666] sm:text-sm">
                    <span>
                        {t(
                            "orderTrackingPage.status.estimatedDelivery",
                            "Estimated Delivery Date:"
                        )}
                    </span>
                    <span>{estimateDisplay}</span>
                </div>
            )}
        </div>
    );
};
export default function Track({ orderNumber = "", order = null }) {
    const { t, language } = useI18n();
    const timeline = useMemo(() => order?.statusHistories ?? [], [order]);
    const statusIndex = useMemo(() => {
        const normalizedStatus = normalizeStatus(order?.statusLabel ?? order?.status ?? "");
        return STATUS_TO_INDEX[normalizedStatus] ?? -1;
    }, [order?.status, order?.statusLabel]);

    const stepLookup = useMemo(() => {
        const lookup = {};
        timeline.forEach((entry) => {
            const normalizedStatus = normalizeStatus(entry.status ?? "");
            const normalizedLabel = normalizeStatus(entry.label ?? "");
            if (normalizedStatus) {
                lookup[normalizedStatus] = entry;
            }
            if (normalizedLabel && !lookup[normalizedLabel]) {
                lookup[normalizedLabel] = entry;
            }
        });
        return lookup;
    }, [timeline]);

    const progressSteps = useMemo(() => {
        return PROGRESS_TEMPLATE.map((step, index) => {
            const entry = stepLookup[step.key];
            const stepLabel = t(`orderTrackingPage.steps.${step.key}`, {
                fallback: step.label ?? step.key?.toUpperCase() ?? "",
                lng: language,
            });
            const { dateLabel } = formatDateParts(entry?.happenedAt, language);
            return {
                ...step,
                label: stepLabel,
                completed: Boolean(entry) || statusIndex >= index,
                dateLabel: entry ? dateLabel : "",
            };
        });
    }, [language, statusIndex, stepLookup, t]);

    const activeStepIndex = useMemo(() => {
        return progressSteps.reduce((latest, step, index) => {
            if (step.completed) {
                return index;
            }
            return latest;
        }, -1);
    }, [progressSteps]);

    const renderTrackingCard = () => {
        if (!order) {
            const noResultsLabel = t("orderTrackingPage.noResults.heading", "No results found.");
            const noResultsDescription = t(
                "orderTrackingPage.noResults.description",
                "Please check your tracking number and try again."
            );
            return (
                <div className="mx-auto mt-10 flex max-w-[800px] flex-col items-center px-4 py-12 text-center sm:mt-[52px] sm:py-[60px]">
                    <img
                        src={noResultFoundIcon}
                        alt={noResultsLabel}
                        className="h-[140px] w-[140px] max-w-full sm:h-[172px] sm:w-[172px]"
                    />
                    <p className="mt-4 text-xs font-normal text-[#808080] sm:mt-5 sm:text-sm">
                        {noResultsLabel}
                    </p>
                    <p className="text-xs font-normal text-[#808080] sm:text-sm">
                        {noResultsDescription}
                    </p>
                </div>
            );
        }

        const heroTitle = t("orderTrackingPage.heroTitle", "ORDER TRACKING");

        return (
            <section className="mx-auto mt-8 w-full max-w-[1320px] px-4 sm:mt-10 sm:px-0">
                <div
                    className="rounded-t-[12px] px-4 py-3 sm:px-8 sm:py-5 lg:px-[55px] lg:py-6"
                    style={{
                        backgroundImage: `url("${orderTrackingBackground}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                    }}
                >
                    <p className="text-base font-semibold tracking-wide text-white sm:text-xl lg:text-2xl">
                        {heroTitle}
                    </p>
                </div>
                <div className="rounded-[12px] bg-white shadow-[0px_12px_32px_rgba(16,24,40,0.08)]">
                    <div className="px-4 py-4 sm:px-6 sm:py-6">
                        <OrderSummary order={order} />
                    </div>
                    <div className="px-4 pb-6 pt-4 sm:px-6 sm:pb-10 sm:pt-6">
                        <OrderStatusHeading
                            status={order.status}
                            statusLabel={order.statusLabel}
                            estimateDeliveryDate={order.estimatedDeliveryDate}
                        />
                        <ProgressSteps steps={progressSteps} activeIndex={activeStepIndex} />

                        <TrackingTimeline
                            timeline={timeline}
                            carrier={order.carrier}
                            trackingNumber={order.trackingNumber}
                        />
                    </div>
                </div>
            </section>
        );
    };

    return (
        <>
            <Head title={t("orderTrackingPage.headTitle", "Track Order")} />
            <StorefrontLayout
                wrapperClassName="bg-[#FBFBFB]"
                breadcrumbs={[
                    { label: t("common.home", "Home"), href: "/" },
                    { label: t("orderTrackingPage.breadcrumb", "Order Tracking") },
                ]}
            >
                <main className="pb-16">
                    <OrderTrackingBanner initialValue={orderNumber} />
                    {renderTrackingCard()}
                </main>
            </StorefrontLayout>
        </>
    );
}
