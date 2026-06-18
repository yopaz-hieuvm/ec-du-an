import { useState } from "react";
import { Link } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";

export default function CartCheckoutActions({
    subtotalFormatted,
    totalFormatted,
    selectedItemsCount = 0,
    onCheckout,
    checkoutDisabled = false,
    creatingDraft = false,
    checkoutError = null,
}) {
    const { t } = useI18n();
    const [isMobileSummaryOpen, setIsMobileSummaryOpen] = useState(true);
    const [mobileCouponCode, setMobileCouponCode] = useState("");

    return (
        <>
            <aside className="w-full hidden lg:block lg:max-w-[420px]">
                <div className="rounded-[8px] border border-[#E6E6E6] bg-white p-6">
                    <div className="text-[20px] font-[500] text-dark mb-4">
                        {t("cart.cartTotal", "Cart Total")}
                    </div>
                    <div className="text-[14px] text-dark border-t border-[#E6E6E6] pt-4">
                        <div className="flex items-center justify-between py-3">
                            <span className="text-sm">{t("cart.subtotalLabel", "Subtotal:")}</span>
                            <span className="font-[500]">{subtotalFormatted}</span>
                        </div>
                        <div className="flex items-center justify-between py-3 border-t border-[#E6E6E6]">
                            <span className="font-[600]">{t("cart.totalLabel", "Total:")}</span>
                            <span className="font-[600] text-[16px]">{totalFormatted}</span>
                        </div>
                        <div className="text-12 text-[#999999]">
                            {t("cart.shippingNote", "(Shipping fee not included)")}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onCheckout}
                        disabled={checkoutDisabled || creatingDraft}
                        className={`mt-5 inline-flex w-full items-center justify-center rounded-[43px] py-[14px] text-[16px] font-[600] transition ${
                            checkoutDisabled || creatingDraft
                                ? "bg-[#E6E6E6] text-[#CCCCCC] cursor-not-allowed"
                                : "bg-primary text-white hover:bg-secondary"
                        }`}
                    >
                        {creatingDraft
                            ? t("cart.checkoutPreparing", "Preparing checkout…")
                            : t("cart.checkout", "Checkout")}{" "}
                        ({selectedItemsCount})
                    </button>
                    {checkoutError ? (
                        <p className="mt-2 text-sm text-[#D71E28]">{checkoutError}</p>
                    ) : null}

                    <Link
                        href="/products"
                        className="flex w-full items-center justify-center mt-5 text-[14px] text-[#4D4D4D] hover:text-[#D71E28] transition underline"
                    >
                        {t("cart.continueShopping", "Continue Shopping")}
                    </Link>
                </div>
            </aside>

            <div className="lg:hidden fixed inset-x-0 bottom-0 z-30 border-t border-[#E6E6E6] bg-white px-4 py-4 shadow-[0_-6px_20px_rgba(0,0,0,0.08)]">
                <div className="mx-auto w-full max-w-[480px]">
                    <div className="flex items-center gap-3 pb-3">
                        <input
                            type="text"
                            value={mobileCouponCode}
                            placeholder={t("cart.coupon.placeholder", "Enter coupon code")}
                            className="h-[40px] w-[256px] flex-1 rounded-full border border-[#E6E6E6] px-4 text-sm text-dark placeholder:text-[#999999] focus:border-[#D71E28] focus:outline-none focus:ring-1 focus:ring-[#FECACA]"
                            onChange={(event) => setMobileCouponCode(event.target.value)}
                        />
                        <button
                            type="button"
                            disabled={!mobileCouponCode.trim()}
                            className={`rounded-full px-6 py-3 text-xs font-medium transition whitespace-nowrap ${
                                mobileCouponCode.trim()
                                    ? "bg-primary text-white hover:bg-secondary"
                                    : "bg-[#F2F2F2] text-[#CCCCCC] cursor-not-allowed"
                            }`}
                        >
                            {t("cart.coupon.apply", "Apply")}
                        </button>
                    </div>
                    {isMobileSummaryOpen ? (
                        <div className="space-y-2 text-[14px] text-dark pb-3">
                            <div className="flex items-center justify-between">
                                <span>{t("cart.subtotalLabel", "Subtotal:")}</span>
                                <span className="font-[500]">{subtotalFormatted}</span>
                            </div>
                        </div>
                    ) : null}
                    <div className="pt-3 flex items-center justify-between gap-4 border-t border-gray-50 mb-[10px]">
                        <div className="flex flex-col flex-1">
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-[600] text-[#4D4D4D]">
                                    {t("cart.totalLabel", "Total:")}
                                </span>
                            </div>
                            <span className="text-[18px] font-semibold text-gray-900">
                                {totalFormatted}
                                <button
                                    type="button"
                                    onClick={() => setIsMobileSummaryOpen((previous) => !previous)}
                                    aria-expanded={isMobileSummaryOpen}
                                    aria-label={
                                        isMobileSummaryOpen
                                            ? t("cart.hideBreakdown", "Hide order breakdown")
                                            : t("cart.showBreakdown", "Show order breakdown")
                                    }
                                    className="p-1"
                                >
                                    <svg
                                        className={`h-[10px] w-[10px] text-gray-900 transition ${isMobileSummaryOpen ? "" : "rotate-180"}`}
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                    >
                                        <path d="M6 9l6 6 6-6" />
                                    </svg>
                                </button>
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={onCheckout}
                            disabled={checkoutDisabled || creatingDraft}
                            className={`flex-shrink-0 rounded-full px-6 py-3 text-[14px] font-[600] transition ${
                                checkoutDisabled || creatingDraft
                                    ? "bg-[#E6E6E6] text-[#CCCCCC] cursor-not-allowed"
                                    : "bg-primary text-white hover:bg-secondary"
                            }`}
                        >
                            {creatingDraft
                                ? t("cart.checkoutPreparing", "Preparing checkout…")
                                : t("cart.checkout", "Checkout")}{" "}
                            ({selectedItemsCount})
                        </button>
                    </div>
                    {checkoutError ? (
                        <p className="mt-2 text-sm text-[#D71E28]">{checkoutError}</p>
                    ) : null}
                </div>
            </div>
        </>
    );
}
