import viewDetail from "@/assets/icons/view-detail.svg";
import arrowTopRight from "@/assets/icons/arrow-top-right.svg";
import truckIcon from "@/assets/icons/delivery-red.svg";
import { copyToClipboard } from "@/utils/clipboard";
import { useI18n } from "@/Contexts/I18nContext";

const defaultShippingInfo = {
    fullName: "—",
    phone: "—",
    address: "—",
};

export function OrderInformationCard({ summary, paymentStatusLabel }) {
    const { t } = useI18n();
    const resolvedPaymentStatus = paymentStatusLabel ?? summary?.paymentStatus ?? "—";
    return (
        <div className="rounded-[6px] shadow-[0px_1px_6px_0px_#0000001A] bg-white p-4 sm:p-5">
            <h3 className="text-sm font-medium uppercase text-gray-500 tracking-widest mb-4 border-b border-dashed pb-3">
                {t("orders.details.labels.orderInformation", "Order Information")}
            </h3>

            <div className="space-y-3 text-sm text-gray-800">
                <InformationRow
                    label={`${t("orders.details.labels.paymentMethod", "Payment Method")}:`}
                    value={summary?.paymentMethod ?? "—"}
                />
                <InformationRow
                    label={`${t("orders.details.labels.paymentStatus", "Payment Status")}:`}
                    value={resolvedPaymentStatus}
                />
                <InformationRow
                    label={`${t("orders.details.labels.estimatedDelivery", "Est. Delivery")}:`}
                    value={summary?.createdAt ?? "—"}
                />
            </div>
        </div>
    );
}

export function ShippingCard({ shipping = defaultShippingInfo }) {
    const { t } = useI18n();
    const resolvedShipping = {
        fullName: shipping?.fullName || defaultShippingInfo.fullName,
        phone: shipping?.phone || defaultShippingInfo.phone,
        address: shipping?.address || defaultShippingInfo.address,
    };

    return (
        <div className="rounded-[6px] shadow-[0px_1px_6px_0px_#0000001A] bg-white p-4 sm:p-5">
            <h3 className="text-sm font-medium uppercase text-gray-500 tracking-widest mb-4 border-b border-dashed pb-3">
                {t("orders.details.labels.shippingInformation", "Shipping Information")}
            </h3>
            <div className="space-y-3 text-sm text-gray-800">
                <InformationRow
                    label={`${t("orders.details.labels.fullName", "Full Name")}:`}
                    value={resolvedShipping.fullName}
                    align="end"
                />
                <InformationRow
                    label={`${t("orders.details.labels.phone", "Phone")}:`}
                    value={resolvedShipping.phone}
                    align="end"
                />
                <InformationRow
                    label={`${t("orders.details.labels.address", "Address")}:`}
                    value={<span className="whitespace-pre-line">{resolvedShipping.address}</span>}
                    align="end"
                />
            </div>
        </div>
    );
}

export function ShippingDetails({
    status,
    carrier,
    trackingNumber,
    shippingMethod,
    estimatedDeliveryLabel,
    orderNumber,
}) {
    const { t } = useI18n();
    const showShippingCode =
        Boolean(trackingNumber) ||
        ["in_delivery", "delivering", "delivered", "completed"].includes(status);
    const resolvedCarrier = carrier || t("orders.details.fallbacks.carrier", "Viettel Post");
    const resolvedShippingMethod =
        shippingMethod || t("orders.details.fallbacks.shippingMethod", "Economy Delivery");
    const resolvedEstimate =
        estimatedDeliveryLabel ||
        t("orders.details.fallbacks.deliveryEstimate", "Deliver within 3–5 days");
    const trackingValue =
        trackingNumber || t("orders.details.fallbacks.trackingUnavailable", "N/A");
    const trackHref = orderNumber
        ? `/track-order?order_number=${encodeURIComponent(orderNumber)}`
        : "/track-order";

    return (
        <div className="rounded-[6px] bg-white p-4 shadow-[0px_1px_6px_0px_#0000001A] sm:p-6 sm:shadow-none">
            <h3 className="text-sm font-medium text-[#1A1A1A] sm:text-lg">
                {t("orders.details.labels.shippingDetails", "Shipping Details")}
            </h3>

            <hr className="my-4 border-dashed border-gray-200" />

            <div className="space-y-5 text-sm">
                <InformationRow
                    label={t("orders.details.labels.carrier", "Carrier")}
                    value={resolvedCarrier}
                    showIconTruck={true}
                />
                {showShippingCode && (
                    <InformationRow
                        label={t("orders.details.labels.shippingCode", "Shipping Code")}
                        value={
                            <div className="flex items-center gap-2">
                                <span className="font-semibold text-[#1A1A1A]">
                                    {trackingValue}
                                </span>
                                {trackingNumber && (
                                    <img
                                        src={viewDetail}
                                        alt={t("orderTrackingPage.timeline.copyIcon", "Copy")}
                                        className="h-4 w-4 cursor-pointer opacity-60 hover:opacity-100"
                                        onClick={() => copyToClipboard(trackingNumber)}
                                    />
                                )}
                            </div>
                        }
                    />
                )}
                <InformationRow
                    label={t("orders.details.labels.shippingOption", "Shipping Option")}
                    value={
                        <div className="text-right">
                            <p className="font-medium text-[#1A1A1A]">{resolvedShippingMethod}</p>
                            <p className="text-xs text-gray-500 -mt-[2px]">{resolvedEstimate}</p>
                        </div>
                    }
                />
            </div>

            {showShippingCode && (
                <div className="pt-5 flex justify-start sm:justify-end">
                    <a
                        href={trackHref}
                        className="text-blue-600 text-sm font-medium inline-flex items-center gap-1 hover:underline"
                    >
                        {t(
                            "orders.details.labels.trackOrderLink",
                            "Click here to track your order"
                        )}
                        <img src={arrowTopRight} className="w-4 h-4 mt-[1px]" />
                    </a>
                </div>
            )}
        </div>
    );
}

const InformationRow = ({
    label,
    value,
    valueClassName = "",
    align = "between",
    showIconTruck = false,
}) => (
    <div
        className={`flex ${
            align === "end" ? "items-start justify-between" : "items-center justify-between"
        }`}
    >
        <span className="text-[12px] text-gray-400 uppercase">{label}</span>
        <span className={`text-right font-normal text-[#1A1A1A] ${valueClassName}`}>
            {showIconTruck && <img src={truckIcon} className="inline-block w-4 h-4 mr-1" />}
            {value}
        </span>
    </div>
);
