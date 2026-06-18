import orderPlacedTracking from "@/assets/icons/tracking/order-placed-gray.svg";
import packagingTracking from "@/assets/icons/tracking/packaging-gray.svg";
import deliveringTracking from "@/assets/icons/tracking/delivering-gray.svg";
import deliveredIconGray from "@/assets/icons/check-gray.svg";
import orderPlacedRed from "@/assets/icons/order-placed-red.svg";
import packagingIconRed from "@/assets/icons/packaging-red.svg";
import deliveryIconSuccess from "@/assets/icons/check-success.svg";
import truckIcon from "@/assets/icons/delivery-red.svg";
import canceledIcon from "@/assets/icons/canceled.svg";

const TIMELINE_ICONS = {
    order_placed: orderPlacedTracking,
    packaging: packagingTracking,
    delivering: deliveringTracking,
    delivered: deliveredIconGray,
};

const ACTIVE_TIMELINE_ICONS = {
    order_placed: orderPlacedRed,
    packaging: packagingIconRed,
    delivering: truckIcon,
    delivered: deliveryIconSuccess,
    cancelled: canceledIcon,
};

const normalizeStatus = (value) =>
    String(value ?? "")
        .toLowerCase()
        .replace(/\s+/g, "_")
        .replace(/-+/g, "_");

const STATUS_ALIASES = {
    ordered: "order_placed",
    order_placed: "order_placed",
    payment_confirmed: "payment_confirmed",
    waiting_payment: "waiting_payment",
    waiting_confirmation: "waiting_confirmation",
    packaging: "packaging",
    ready_to_ship: "ready_to_ship",
    handover: "handover",
    delivering: "delivering",
    in_delivery: "in_delivery",
    delivery_in_progress: "delivery_in_progress",
    shipped: "shipped",
    delivered: "delivered",
    completed: "completed",
    returned: "returned",
    return_initiated: "return_initiated",
    cancelled: "cancelled",
    canceled: "cancelled",
    cancellation_requested: "cancellation_requested",
};

export const getTimelineIcon = ({ normalized, isLatest }) => {
    const resolvedKey = STATUS_ALIASES[normalizeStatus(normalized)] ?? normalizeStatus(normalized);

    if (isLatest && ACTIVE_TIMELINE_ICONS[resolvedKey]) {
        return { type: "image", src: ACTIVE_TIMELINE_ICONS[resolvedKey] };
    }

    const iconSrc = TIMELINE_ICONS[resolvedKey];
    if (iconSrc) {
        return { type: "image", src: iconSrc };
    }

    return { type: "dot" };
};
