import { getTimelineIcon } from "@/Pages/Account/OrderDetails/orderDetailUtils";
import { formatDateParts, normalizeStatus } from "@/Pages/Orders/trackUtils";
import { useI18n } from "@/Contexts/I18nContext";

const BASE_TIMELINE = [
    {
        key: "order_placed",
        label: "Order placed",
        date: "Jun 15, 2025",
        time: "08:29",
    },
    {
        key: "payment_confirmed",
        label: "Payment confirmed",
        date: "Jun 15, 2025",
        time: "08:32",
    },
    {
        key: "packaging",
        label: "Packaging",
        date: "Jun 15, 2025",
        time: "13:55",
    },
    {
        key: "delivering",
        label: "Delivering",
        date: "Jun 16, 2025",
        time: "08:29",
    },
    {
        key: "delivered",
        label: "Delivered",
        date: "Jun 18, 2025",
        time: "17:02",
    },
];

const CANCELLED_TIMELINE = [
    {
        key: "order_placed",
        label: "Order placed",
        date: "Jun 15, 2025",
        time: "08:29",
    },
    {
        key: "cancelled",
        label: "Canceled",
        date: "Jun 15, 2025",
        time: "17:02",
    },
];

const STATUS_TO_ACTIVE = {
    waiting_payment: "order_placed",
    waiting_confirmation: "payment_confirmed",
    packaging: "packaging",
    in_delivery: "delivering",
    delivering: "delivering",
    completed: "delivered",
    delivered: "delivered",
    cancelled: "cancelled",
};

const buildTimeline = (status) => {
    const normalizedStatus = (status ?? "").toLowerCase();
    const isCancelled = normalizedStatus === "cancelled";
    const activeKey = STATUS_TO_ACTIVE[normalizedStatus];
    const timelineSource = isCancelled ? CANCELLED_TIMELINE : BASE_TIMELINE;
    const activeIndex = timelineSource.findIndex((entry) => entry.key === activeKey);

    const visibleTimeline =
        activeIndex >= 0 ? timelineSource.slice(0, activeIndex + 1) : timelineSource;

    return visibleTimeline.map((entry, index) => ({
        id: entry.key,
        label: entry.label,
        date: entry.date,
        time: entry.time,
        status:
            activeIndex === -1
                ? "pending"
                : index < activeIndex
                  ? "done"
                  : index === activeIndex
                    ? "active"
                    : "pending",
    }));
};

const normalizeTrackingEntries = (entries = []) => {
    if (!Array.isArray(entries) || entries.length === 0) {
        return [];
    }

    const total = entries.length;

    return entries.map((entry, index) => {
        const { dateLabel, timeLabel } = formatDateParts(entry?.happenedAt);
        const isLatest = index === total - 1;
        const resolvedDate = dateLabel === "--" ? "" : dateLabel;
        return {
            id: entry?.status ?? entry?.id ?? `step-${index}`,
            label: entry?.label ?? entry?.status ?? "",
            date: resolvedDate,
            time: timeLabel ?? "",
            status: isLatest ? "active" : "done",
        };
    });
};

export default function TrackingTimeline({ status, statusHistories }) {
    const normalizedEntries = normalizeTrackingEntries(statusHistories);
    const trackingTimeline =
        normalizedEntries.length > 0 ? normalizedEntries : buildTimeline(status);
    const hasEntries = trackingTimeline.length > 0;
    const { t } = useI18n();
    const emptyMessage = t(
        "orderTrackingPage.timeline.emptyState",
        "Tracking updates will appear here once the package is handed to the carrier."
    );
    const translateEntryLabel = (entry) => {
        const key = normalizeStatus(entry.id ?? entry.label ?? entry.status ?? "");
        if (!key) {
            return entry.label ?? entry.status ?? "";
        }

        return t(`orderTrackingPage.statuses.${key}`, entry.label ?? entry.status ?? "");
    };
    return (
        <div className="rounded-[6px] bg-white p-4  shadow-[0px_1px_6px_0px_#0000001A] sm:p-6 sm:shadow-none">
            <h3 className="text-sm font-medium text-[#1A1A1A] sm:text-lg">
                {t("orderTrackingPage.timeline.heading", "Tracking Timeline")}
            </h3>

            {hasEntries ? (
                <ul className="mt-4 py-[23px] px-[10px] border-y-[1px] border-dashed border-gray-200 space-y-5 sm:py-[30px] sm:px-[16px] sm:space-y-6">
                    {trackingTimeline.map((entry, index) => {
                        const isLatest = entry.status === "active";
                        const isLast = index === trackingTimeline.length - 1;
                        const normalizedKey = normalizeStatus(entry.id ?? entry.label);
                        const isCancelled = ["cancelled", "canceled"].includes(normalizedKey);
                        const icon = getTimelineIcon({
                            normalized: entry.id ?? entry.label,
                            isLatest,
                        });
                        const timestampLabel = [entry.date, entry.time].filter(Boolean).join(", ");

                        const labelClass = [
                            "text-sm",
                            isLatest ? "font-medium" : "font-normal",
                            isCancelled
                                ? "text-[#CF1322]"
                                : normalizedKey === "delivered" && isLatest
                                  ? "text-[#389E0D]"
                                  : isLatest
                                    ? "text-[#1A1A1A]"
                                    : "text-gray-900",
                        ].join(" ");

                        return (
                            <li key={`${entry.id}-${index}`} className="relative pl-10">
                                {!isLast && (
                                    <span className="absolute left-[9.5px] top-[29px] bottom-0 h-4/5 w-[1px] bg-gray-200" />
                                )}

                                <span className="absolute left-0 top-1 flex h-5 w-5 items-center justify-center">
                                    {icon.type === "image" ? (
                                        <img src={icon.src} className="opacity-100" />
                                    ) : (
                                        <span
                                            className={`block h-[11px] w-[11px] rounded-full ${
                                                isCancelled
                                                    ? "bg-[#CF1322]"
                                                    : isLatest
                                                      ? "bg-[#389E0D]"
                                                      : "bg-gray-300"
                                            }`}
                                        />
                                    )}
                                </span>

                                <p className={labelClass}>{translateEntryLabel(entry)}</p>

                                <p className="mt-1 text-xs text-gray-500">{timestampLabel}</p>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="mt-4 text-sm text-gray-500">{emptyMessage}</p>
            )}
        </div>
    );
}
