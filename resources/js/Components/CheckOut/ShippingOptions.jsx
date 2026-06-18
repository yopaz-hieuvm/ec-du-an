import { useI18n } from "@/Contexts/I18nContext";
import { useState, useEffect, useMemo } from "react";

export default function ShippingOptions({ shippingOptions, selectedShipping, onSelectShipping }) {
    const { t } = useI18n();
    const [selected, setSelected] = useState("");
    const handleChange = (value) => {
        setSelected((prev) => (prev === value ? "" : value));
    };

    return (
        shippingOptions && (
            <div className="w-full text-[#1A1A1A]">
                <h1 className="mb-5 text-[16px] lg:text-[24px] font-[500]">
                    {t("checkout.sections.shippingOptions", "Shipping Options")}
                </h1>

                <div className="space-y-5">
                    {shippingOptions.map((option) => (
                        <button
                            key={option.id}
                            onClick={() => onSelectShipping(option.id)}
                            className="w-full rounded-[6px] py-[11px] lg:py-4 px-5 text-left shadow-[0px_1px_6px_0px_rgba(0,0,0,0.1)]"
                            type="button"
                        >
                            <div className="flex gap-3">
                                <div className="flex-shrink-0">
                                    <span
                                        className={`flex h-5 w-5 items-center justify-center rounded-full border transition-all duration-200 ${selectedShipping === option.id
                                            ? "border-[#DB1A21]"
                                            : "border-[#D9D9D9]"
                                            }`}
                                        aria-hidden="true"
                                    >
                                        <span
                                            className={`h-2.5 w-2.5 rounded-full ${selectedShipping === option.id
                                                ? "bg-[#DB1A21]"
                                                : "bg-transparent"
                                                }`}
                                        />
                                    </span>
                                </div>

                                <div className="flex-1">
                                    <div className="flex gap-2 flex-col">
                                        <div className="text-[14px]">
                                            {option.label ?? option.title ?? ""}
                                            {option.price_label ?? option.price_formatted ?? ""}
                                        </div>
                                        <p className="text-[10px] lg:text-[12px] text-[#808080]">
                                            {option.description}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </button>
                    ))}
                </div>
            </div>
        )
    );
}
