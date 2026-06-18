import orderPlacedIcon from "@/assets/icons/order-placed.svg";
import packagingIcon from "@/assets/icons/packaging-2.svg";
import deliveryIcon from "@/assets/icons/delivery.svg";
import deliveredIcon from "@/assets/icons/check.svg";
import deliveryIconSuccess from "@/assets/icons/check-success.svg";
import deliveredIconGray from "@/assets/icons/check-gray.svg";
import orderPlacedTracking from "@/assets/icons/tracking/order-placed-gray.svg";
import packagingTracking from "@/assets/icons/tracking/packaging-gray.svg";
import deliveringTracking from "@/assets/icons/tracking/delivering-gray.svg";
import truckIcon from "@/images/truck.svg";
import packagingIconRed from "@/assets/icons/packaging-red.svg";

const resolveLocale = (locale) =>
    typeof locale === "string" && locale.length > 0 ? locale : "en-US";

export const PROGRESS_TEMPLATE = [
    {
        key: "ordered",
        label: "ORDERED",
        icon: orderPlacedIcon,
        color: "#DB1A21",
    },
    {
        key: "packaging",
        label: "PACKAGING",
        icon: packagingIcon,
        color: "#08979C",
    },
    {
        key: "delivering",
        label: "DELIVERING",
        icon: deliveryIcon,
        color: "#FFA940",
    },
    {
        key: "delivered",
        label: "DELIVERED",
        icon: deliveredIcon,
        color: "#389E0D",
    },
];

export const TIMELINE_ICONS = {
    ordered: orderPlacedTracking,
    order_placed: orderPlacedTracking,
    packaging: packagingTracking,
    packaging_started: packagingTracking,
    delivering: deliveringTracking,
    shipped: deliveringTracking,
    delivered: deliveredIconGray,
};

const STATUS_COLORS = {
    completed: "#389E0D",
    delivering: "#FFA940",
    delivery_in_progress: "#D48806",
    packaging: "#08979C",
    waiting_payment: "#D4B106",
    waiting_confirmation: "#597EF7",
    cancelled: "#DB1A21",
    default: "#808080",
};

export const normalizeStatus = (value = "") =>
    value.toLowerCase().replace(/\s+/g, "_").replace(/-+/g, "_");

export const formatCurrency = (value) => (value == null ? null : String(value));

export const formatOrderCode = (value) =>
    !value ? null : value.startsWith("#") ? value : `#${value}`;

export const formatPlacedAt = (isoString, locale = "en-US") => {
    if (!isoString) {
        return null;
    }

    return formatDateParts(isoString, locale);
};

export const formatDateParts = (isoString, locale = "en-US") => {
    if (!isoString) {
        return { dateLabel: "--", timeLabel: null };
    }

    const resolvedLocale = resolveLocale(locale);
    const date = new Date(isoString);
    return {
        dateLabel: date.toLocaleDateString(resolvedLocale, {
            month: "short",
            day: "numeric",
            year: "numeric",
        }),
        timeLabel: date.toLocaleTimeString(resolvedLocale, {
            hour: "2-digit",
            minute: "2-digit",
        }),
    };
};

export const formatShortDate = (isoString, locale = "en-US") => {
    if (!isoString) {
        return null;
    }

    const resolvedLocale = resolveLocale(locale);
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) {
        return null;
    }

    return date.toLocaleDateString(resolvedLocale, {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

export const getStatusColor = (status) =>
    STATUS_COLORS[normalizeStatus(status ?? "")] ?? STATUS_COLORS.default;

export const copyToClipboard = (value) => {
    if (!value) {
        return;
    }

    if (typeof navigator !== "undefined" && navigator.clipboard) {
        navigator.clipboard.writeText(value);
    }
};

export const formatMoney = (value, currency, locale = "en-US", isMinorUnit = true) => {
    if (value == null || value === "") return null;

    const amount = Number(value);
    if (Number.isNaN(amount)) return null;

    const normalizedAmount = isMinorUnit ? amount / 100 : amount;

    return new Intl.NumberFormat(resolveLocale(locale), {
        style: "currency",
        currency,
    }).format(normalizedAmount);
};

export const getTimelineIcon = ({ normalized, isLatest }) => {
    if (normalized === "delivering" && isLatest) {
        return { type: "image", src: truckIcon };
    }

    if (normalized === "delivered" && isLatest) {
        return { type: "image", src: deliveryIconSuccess };
    }

    if (normalized === "packaging" && isLatest) {
        return { type: "image", src: packagingIconRed };
    }

    const iconSrc = TIMELINE_ICONS[normalized];
    if (iconSrc) {
        return { type: "image", src: iconSrc };
    }

    return { type: "dot" };
};

export const formatCurrencyWithValue = (value, currency, locale = "en-US") => {
    if (value == null) return null;

    const amount = Number(value);
    if (Number.isNaN(amount)) return null;

    const normalized = typeof currency === "string" ? currency.toUpperCase() : "";
    const symbol = normalized === "USD" ? "$" : normalized === "KHR" ? "៛" : normalized;
    const decimals = normalized === "KHR" ? 0 : 2;
    const resolvedLocale =
        normalized === "USD" || normalized === "KHR" ? "en-US" : resolveLocale(locale);

    const formattedValue = new Intl.NumberFormat(resolvedLocale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(amount);

    return String(`${symbol}${formattedValue}`);
};
