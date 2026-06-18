import { useState } from "react";
// import chat from "@/assets/icons/chat-2.svg";
import store from "@/assets/icons/store.svg";
import note from "@/assets/icons/note-red.svg";
import { useI18n } from "@/Contexts/I18nContext";

const formatCurrency = (value) => (value == null ? "" : String(value));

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

const OrderItem = ({ item }) => {
    const priceDisplay = formatCurrency(item.price);
    const oldPriceDisplay = item.oldPrice ? formatCurrency(item.oldPrice) : "";
    const lineTotalDisplay = formatCurrency(item.lineTotal);
    const variantLabel = resolveVariantLabel(item.name, item.variant);

    return (
        <div className="flex gap-3 border-b border-gray-50 p-4 last:border-none sm:grid sm:grid-cols-[80px,1fr,120px,60px,110px] sm:items-center sm:gap-4">
            <div className="flex-shrink-0 h-[72px] w-[72px] overflow-hidden rounded-[6px] bg-gray-50 border border-[#F2F2F2]">
                <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
            </div>

            <div className="flex items-center justify-between flex-1 gap-1">
                <div className="space-y-[6px]">
                    <p className="text-sm font-medium text-gray-900 sm:text-base">{item.name}</p>
                    {variantLabel && (
                        <div className="flex items-start justify-between gap-3 sm:block">
                            <p className="text-xs text-gray-500 sm:text-sm">{variantLabel}</p>
                        </div>
                    )}
                    <div className="mt-1 flex items-center gap-2 sm:hidden">
                        {oldPriceDisplay && (
                            <div className="text-xs text-gray-400 line-through">
                                {oldPriceDisplay}
                            </div>
                        )}
                        <div className="text-sm font-medium text-[#1A1A1A]">{priceDisplay}</div>
                    </div>
                </div>
                <div className="text-xs font-medium text-gray-500 sm:hidden">x{item.quantity}</div>
            </div>

            <div className="hidden sm:flex sm:items-center sm:gap-[10px] sm:text-right">
                {oldPriceDisplay && (
                    <div className="text-xs text-gray-400 line-through">{oldPriceDisplay}</div>
                )}
                <div className="text-sm font-medium text-[#1A1A1A]">{priceDisplay}</div>
            </div>

            <div className="hidden sm:block text-right text-sm font-normal text-[#1A1A1A]">
                x{item.quantity}
            </div>

            <div className="hidden sm:block text-right text-sm font-medium text-[#1A1A1A]">
                {lineTotalDisplay}
            </div>
        </div>
    );
};

const OrderNote = ({ note: noteText }) => {
    const { t } = useI18n();
    const resolvedNote = String(noteText ?? "").trim();

    return (
        <div className="mt-4">
            <h3 className="text-sm font-medium text-[#808080] flex items-center gap-2">
                <img src={note} alt={t("orders.details.labels.orderNote", "Order Note")} />
                <span>{t("orders.details.labels.orderNote", "Order Note")}</span>
            </h3>
            <p className="mt-2 rounded-[6px] bg-[#F8F8F8] p-4 text-sm text-[#1A1A1A]">
                {resolvedNote || t("orders.details.labels.noNotesProvided", "No notes provided.")}
            </p>
        </div>
    );
};

const OrderTotals = ({ subtotal, shipping, total, tax = "$0.00", showTotal = true }) => {
    const { t } = useI18n();
    const subtotalDisplay = formatCurrency(subtotal);
    const shippingDisplay = formatCurrency(shipping ?? "$0.00");
    const totalDisplay = formatCurrency(total ?? subtotal ?? "");
    const renderLabel = (label) => (
        <span className="text-xs sm:text-sm font-normal text-[#1A1A1A]">
            {label}
            <span className="sm:hidden">:</span>
        </span>
    );

    console.log("tax: ", tax);
    return (
        <div className="space-y-3 text-sm text-gray-700">
            <div className="flex justify-between sm:uppercase">
                {renderLabel(t("orders.details.labels.subtotal", "Subtotal"))}
                <span className="text-xs sm:text-sm font-medium text-[#1A1A1A]">
                    {subtotalDisplay}
                </span>
            </div>

            {/* <div className="flex justify-between">
                <span>TAX</span>
                <span>{tax}</span>
            </div> */}

            <div className="flex justify-between sm:uppercase">
                {renderLabel(t("orders.details.labels.shippingFee", "Shipping fee"))}
                <span className="text-xs sm:text-sm font-medium text-[#1A1A1A]">
                    {shippingDisplay}
                </span>
            </div>

            {showTotal && (
                <div className="flex justify-between border-t border-gray-300 pt-3">
                    <span className="text-lg font-medium text-[#1A1A1A]">
                        {t("orders.details.labels.total", "Total")}
                    </span>
                    <span className="text-lg font-semibold text-[#A8071A]">{totalDisplay}</span>
                </div>
            )}
        </div>
    );
};

export default function ProductTable({
    items = [],
    sellerName,
    sellerImageUrl,
    totals = {},
    note: noteText,
}) {
    const { t } = useI18n();
    const subtotal = totals?.subtotal ?? null;
    const shippingFee = totals?.shipping ?? null;
    const total = totals?.total ?? subtotal ?? "";
    const [isTotalsOpen, setIsTotalsOpen] = useState(false);

    return (
        <>
            <div className="rounded-[6px] border border-gray-100 bg-white shadow-sm">
                <div className="flex justify-between gap-3 rounded-t-[6px] bg-[#D6E4FF] px-4 py-3 sm:items-center sm:px-6">
                    <h3 className="flex items-center gap-2 text-sm font-semibold text-[#1A1A1A]">
                        <img
                            src={sellerImageUrl}
                            alt={sellerName || t("common.store", "Store")}
                            className="h-9 w-9 rounded-full"
                        />
                        <p className="text-[#1A1A1A] font-medium text-sm">{sellerName || ""}</p>
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        {/* <div className="flex items-center gap-2 rounded-[30px] bg-[#FFFFFF] px-3 py-1.5 text-[11px] text-[#666666] cursor-pointer hover:bg-gray-100 sm:px-4 sm:py-2 sm:text-xs">
                            <img src={chat} alt="Chat" className="w-4 h-4" />
                            <p>Chat</p>
                        </div> */}
                        <div className="hidden items-center gap-2 rounded-[30px] bg-[#FFFFFF] px-3 py-1.5 text-[11px] text-[#666666] cursor-pointer hover:bg-gray-100 sm:flex sm:px-4 sm:py-2 sm:text-xs">
                            <img src={store} alt={t("common.store", "Store")} className="w-4 h-4" />
                            <p>{t("store.viewShop", "View Shop")}</p>
                        </div>
                    </div>
                </div>
                {items.map((item) => (
                    <OrderItem key={item.id} item={item} />
                ))}

                <div className="border-t border-gray-100 sm:hidden">
                    {isTotalsOpen && (
                        <div className="px-4 py-4">
                            <OrderTotals
                                subtotal={subtotal}
                                shipping={shippingFee}
                                total={total}
                                showTotal={false}
                            />
                        </div>
                    )}
                    <button
                        type="button"
                        onClick={() => setIsTotalsOpen((prev) => !prev)}
                        className="flex w-full items-center justify-end gap-2 border-t border-gray-100 px-4 py-3 text-sm"
                        aria-expanded={isTotalsOpen}
                    >
                        <span className="font-medium text-[#1A1A1A]">
                            {t("orders.details.labels.total", "Total")}:
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-[#A8071A]">
                                {formatCurrency(total)}
                            </span>
                            <svg
                                aria-hidden="true"
                                className={`h-4 w-4 text-gray-400 transition-transform ${isTotalsOpen ? "rotate-180" : ""}`}
                                viewBox="0 0 20 20"
                                fill="none"
                            >
                                <path
                                    d="M5 7.5L10 12.5L15 7.5"
                                    stroke="currentColor"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </div>
                    </button>
                </div>

                <div className="hidden border-t border-gray-100 sm:flex">
                    <div className="w-3/5 p-6">
                        <OrderNote note={noteText} />
                    </div>

                    <div className="w-2/5 p-6">
                        <OrderTotals subtotal={subtotal} shipping={shippingFee} total={total} />
                    </div>
                </div>
            </div>
            <div className="w-full sm:hidden">
                <OrderNote note={noteText} />
            </div>
        </>
    );
}
