export default function AdditionalInfo({
    t,
    notes,
    onNotesChange,
    className = "",
    titleClassName = "",
    labelClassName = "",
    textareaClassName = "",
    noticeClassName = "",
}) {
    return (
        <div className={className}>
            <h2 className={`font-[500] ${titleClassName}`}>
                {t("checkout.sections.additionalInfo", "Additional Info")}
            </h2>
            <div className="space-y-5">
                <label className={`flex flex-col gap-2 ${labelClassName}`}>
                    {t("checkout.additionalInfo.notesLabel", "Order Notes (Optional)")}
                    <textarea
                        rows={4}
                        placeholder={t(
                            "checkout.additionalInfo.notesPlaceholder",
                            "Notes about your order, e.g. special notes for delivery"
                        )}
                        value={notes ?? ""}
                        onChange={(event) => onNotesChange(event.target.value)}
                        className={`rounded-[6px] border border-[#E6E6E6] px-4 py-3 placeholder:text-[#999999] ${textareaClassName}`}
                    />
                </label>

                <p className={`rounded-[6px] bg-[#FEFFE6] p-5 ${noticeClassName}`}>
                    {t(
                        "checkout.additionalInfo.notice",
                        "By placing an order, you agree to our Terms of Service and acknowledge that you have read our Privacy Policy. Your payment will be processed securely according to our payment provider's privacy policy."
                    )}
                </p>
            </div>
        </div>
    );
}
