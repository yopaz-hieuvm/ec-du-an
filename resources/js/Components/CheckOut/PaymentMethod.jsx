import FormInputField from "../FormInputField";
import { useI18n } from "@/Contexts/I18nContext";

export default function PaymentMethod({
    paymentGroups = [],
    setSelectedPaymentMethod,
    selectedPaymentMethod,
    errorMessage = "",
    className = "",
}) {
    const { t } = useI18n();

    const handleAddCard = (event) => {
        event.preventDefault();
    };

    const handleSelect = (methodId) => {
        setSelectedPaymentMethod(methodId);
    };

    const handleKeySelect = (event, methodId) => {
        if (event.key === " " || event.key === "Enter") {
            event.preventDefault();
            handleSelect(methodId);
        }
    };

    const renderMethodCard = (method, layout) => {
        const isSelected = selectedPaymentMethod === method.id;
        const description =
            typeof method.description === "string" ? method.description.trim() : method.description;
        const hasDescription = Boolean(description);
        const hasExtraContent = isSelected && method.id === "new";
        const alignContentCenter = !hasDescription && !hasExtraContent;
        const cardClasses = [
            "flex w-full flex-col rounded-[6px] border bg-white px-4 py-3 lg:px-[20px] lg:py-[16px] text-left transition",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FECACA]",
            layout === "grid" ? "h-full" : "",
        ]
            .filter(Boolean)
            .join(" ");

        return (
            <div
                key={method.id}
                role="radio"
                tabIndex={0}
                aria-checked={isSelected}
                className={cardClasses}
                onClick={() => handleSelect(method.id)}
                onKeyDown={(event) => handleKeySelect(event, method.id)}
            >
                <div className={`flex items-center gap-4 ${alignContentCenter ? "my-auto" : ""}`}>
                    <span
                        className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                            isSelected ? "border-[#DB1A21]" : "border-[#D9D9D9]"
                        }`}
                        aria-hidden="true"
                    >
                        <span
                            className={`h-2.5 w-2.5 rounded-full ${
                                isSelected ? "bg-[#DB1A21]" : "bg-transparent"
                            }`}
                        />
                    </span>
                    <div className={`flex flex-1 flex-col ${hasDescription ? "gap-1" : ""}`}>
                        <span className="text-[14px] text-gray-900">{method.label}</span>
                        {hasDescription ? (
                            <span className="text-[10px] lg:text-[12px] leading-[150%] text-gray-500">
                                {description}
                            </span>
                        ) : null}
                    </div>
                    {method.logo ? (
                        method.id === "new" ? (
                            <div className="flex h-[52px] w-[120px] items-center justify-center">
                                <img
                                    src={method.logo}
                                    alt={method.label}
                                    className="object-contain"
                                    style={{ width: "100px", height: "37px" }}
                                />
                            </div>
                        ) : (
                            <div className="flex h-[32px] w-[32px] lg:h-[40px] lg:w-[40px]">
                                <img
                                    src={method.logo}
                                    alt={method.label}
                                    className="max-h-full max-w-full object-contain"
                                />
                            </div>
                        )
                    ) : null}
                </div>

                {isSelected && method.id === "new" && (
                    <form
                        onSubmit={handleAddCard}
                        className="mt-5 space-y-4 border-t border-[#F5F5F5] pt-4"
                        autoComplete="off"
                    >
                        <FormInputField
                            type="text"
                            placeholder={t(
                                "checkout.payment.cardNumberPlaceholder",
                                "1234 5678 9010 0101"
                            )}
                            className="w-full rounded-[10px] border border-[#E6E6E6] bg-white px-4 py-3 text-[14px]"
                            autoComplete="cc-number"
                            required
                            name="card_number_input"
                            label={t("checkout.payment.cardNumber", "Card Number")}
                        />

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <FormInputField
                                type="text"
                                placeholder={t("checkout.payment.expiryPlaceholder", "05/26")}
                                autoComplete="cc-exp"
                                className="w-full rounded-[10px] border border-[#E6E6E6] bg-white px-3 py-2 text-[14px]"
                                required
                                name="card_expiry_input"
                                label={t("checkout.payment.expiryDate", "Expiry Date")}
                            />

                            <FormInputField
                                type="text"
                                placeholder={t("checkout.payment.cvvPlaceholder", "CVV/CVC")}
                                className="w-full rounded-[10px] border border-[#E6E6E6] bg-white px-3 py-2 text-[14px]"
                                required
                                name="card_cvc_input"
                                autoComplete="cc-csc"
                                label={t("checkout.payment.cvvLabel", "CVV/CVC")}
                            />
                        </div>

                        <FormInputField
                            type="text"
                            placeholder={t(
                                "checkout.payment.cardholderPlaceholder",
                                "Cardholder name"
                            )}
                            className="w-full rounded-[10px] border border-[#E6E6E6] bg-white px-3 py-2 text-[14px]"
                            autoComplete="cc-name"
                            required
                            name="card_holder_input"
                            label={t("checkout.payment.cardholderName", "Cardholder Name")}
                        />

                        <label className="flex items-center gap-3 text-[14px]">
                            <input
                                type="checkbox"
                                className="h-5 w-5 rounded border-gray-300 text-[#D71E28] focus:ring-[#D71E28] hover:cursor-pointer focus:outline-none focus:ring-0 focus:ring-offset-0
                                    focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0
                                    !outline-none !ring-0 !ring-offset-0"
                                defaultChecked
                            />
                            <span>
                                {t("checkout.payment.saveCard", "Save card for future payments")}
                            </span>
                        </label>

                        <button
                            type="submit"
                            className="inline-flex items-center rounded-full bg-[#DB1A21] px-8 py-[12px] text-[14px] font-[600] text-white transition hover:bg-[#b9151c]"
                        >
                            {t("checkout.payment.addCard", "Add Card")}
                        </button>
                    </form>
                )}
            </div>
        );
    };

    return (
        <div className={`space-y-6 text-dark ${className}`}>
            <h2 className="text-[16px] lg:text-[24px] font-[500]">
                {t("checkout.sections.paymentMethod", "Payment Method")}
            </h2>

            <div className="space-y-6">
                {paymentGroups.map((group) => (
                    <section key={group.id} className="space-y-4">
                        <p className="text-[12px] text-gray-500">{group.title}</p>
                        <div
                            role="radiogroup"
                            aria-label={group.title}
                            className={
                                group.layout === "grid"
                                    ? "grid grid-cols-1 gap-4 md:grid-cols-2"
                                    : "flex flex-col lg:flex-row gap-[10px] lg:gap-4"
                            }
                        >
                            {group.methods.map((method) => renderMethodCard(method, group.layout))}
                        </div>
                    </section>
                ))}
                {errorMessage ? <p className="text-sm text-[#D71E28]">{errorMessage}</p> : null}
            </div>
        </div>
    );
}
