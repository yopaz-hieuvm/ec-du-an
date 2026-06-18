import orderPlaced from "@/assets/icons/order-placed.svg";
import packaging from "@/assets/icons/packaging-2.svg";
import delivery from "@/assets/icons/delivery.svg";
import completed from "@/assets/icons/check.svg";
import { formatShortDate } from "@/Pages/Orders/trackUtils";
import ProgressSteps from "@/Components/Orders/ProgressSteps";
import { useI18n } from "@/Contexts/I18nContext";

const buildProgressTemplate = (t) => [
    {
        key: "placed",
        label: t("orderTrackingPage.steps.ordered", "Ordered"),
        color: "var(--color-primary)",
        icon: <img src={orderPlaced} className="h-[12px] sm:h-[18px]" />,
    },
    {
        key: "packaging",
        label: t("orderTrackingPage.steps.packaging", "Packaging"),
        color: "#08979C",
        icon: <img src={packaging} className="h-[12px] sm:h-[18px]" />,
    },
    {
        key: "in_delivery",
        label: t("orderTrackingPage.steps.delivering", "Delivering"),
        color: "#FFA940",
        icon: <img src={delivery} className="h-[12px] sm:h-[14px]" />,
    },
    {
        key: "delivered",
        label: t("orderTrackingPage.steps.delivered", "Delivered"),
        status: "upcoming",
        color: "#389E0D",
        icon: <img src={completed} className="h-[12px] sm:h-[18px]" />,
    },
];

const STATUS_TO_INDEX = {
    placed: 0,
    ordered: 0,
    waiting_payment: 0,
    waiting_confirmation: 0,
    packaging: 1,
    in_delivery: 2,
    delivering: 2,
    completed: 3,
    delivered: 3,
    returned: 3,
};

const normalizeStatus = (value) =>
    String(value ?? "")
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/-+/g, "_");

const findHistoryDate = (histories, statuses) => {
    if (!Array.isArray(histories) || histories.length === 0) {
        return null;
    }

    const normalizedStatuses = statuses.map(normalizeStatus);
    const match = histories.find((history) =>
        normalizedStatuses.includes(normalizeStatus(history?.status))
    );

    return match?.happenedAt ?? null;
};

const resolveProgressSteps = (statusHistories, placedAt, t) => {
    const histories = Array.isArray(statusHistories) ? [...statusHistories] : [];
    histories.sort((a, b) => {
        const aTime = new Date(a?.happenedAt ?? 0).getTime();
        const bTime = new Date(b?.happenedAt ?? 0).getTime();
        const resolvedATime = Number.isNaN(aTime) ? 0 : aTime;
        const resolvedBTime = Number.isNaN(bTime) ? 0 : bTime;
        return resolvedATime - resolvedBTime;
    });

    const placedDate =
        placedAt ??
        findHistoryDate(histories, [
            "ordered",
            "order_placed",
            "waiting_payment",
            "waiting_confirmation",
        ]) ??
        histories[0]?.happenedAt ??
        null;

    const stepDates = {
        placed: placedDate,
        packaging: findHistoryDate(histories, ["packaging", "ready_to_ship", "handover"]),
        in_delivery: findHistoryDate(histories, [
            "delivering",
            "in_delivery",
            "delivery_in_progress",
            "shipped",
        ]),
        delivered: findHistoryDate(histories, ["delivered", "completed", "returned"]),
    };

    return buildProgressTemplate(t).map((step) => ({
        ...step,
        date: stepDates[step.key] ?? null,
    }));
};

export default function OrderProgress({ status, statusHistories, placedAt }) {
    const { t } = useI18n();
    const normalizedStatus = (status ?? "").toLowerCase();
    const activeIndex = STATUS_TO_INDEX[normalizedStatus] ?? -1;
    const progressSteps = resolveProgressSteps(statusHistories, placedAt, t).map((step) => ({
        ...step,
        dateLabel: formatShortDate(step.date),
    }));

    if (normalizedStatus === "cancelled") {
        return null;
    }

    return <ProgressSteps steps={progressSteps} activeIndex={activeIndex} />;
}
