export default function MobileSummaryCard({
    t,
    subtotalLabel,
    shippingLabelText,
    shippingCostDisplay,
    grandTotalLabel,
}) {
    return (
        <div className="mt-4 rounded-[6px] border border-[#E6E6E6] bg-white p-5 text-dark">
            <h3 className="text-[16px] font-medium border-b border-gray-100 pb-3">
                {t("checkout.sections.orderSummary", "Order Summary")}
            </h3>
            <div className="mt-4 space-y-3 border-b border-gray-100 pb-3 text-[14px] text-[#5A5A5A]">
                <div className="flex items-center justify-between text-dark">
                    <span>{t("checkout.orderSummary.subtotal", "Subtotal:")}</span>
                    <span className="font-medium text-gray-900">{subtotalLabel}</span>
                </div>
                <div className="flex items-center justify-between py-3 text-[14px] text-dark">
                    <span className="text-[14px]">{shippingLabelText}</span>
                    <span className="font-medium text-gray-900">{shippingCostDisplay}</span>
                </div>
            </div>
            <div className="mt-4 flex items-center justify-between">
                <span className="text-[16px] font-medium">
                    {t("checkout.orderSummary.total", "Total")}:
                </span>
                <span className="text-[16px] font-semibold">{grandTotalLabel}</span>
            </div>
        </div>
    );
}
