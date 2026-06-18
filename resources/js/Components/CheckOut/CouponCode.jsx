import { useEffect, useState } from "react";
import couponIcon from "@/assets/icons/coupon.svg";
import ticketIcon from "@/assets/icons/ticket.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function CouponCode({ couponList, setIsUsedCoupon }) {
    const [applied, setApplied] = useState({});
    const { t } = useI18n();

    const handleApply = (id) => {
        setApplied((prev) => ({ ...prev, [id]: true }));
    };

    const handleRemove = (id) => {
        setApplied((prev) => ({ ...prev, [id]: false }));
    };

    useEffect(() => {
        setIsUsedCoupon(!!applied.discount10);
    }, [applied.discount10, setIsUsedCoupon]);

    return (
        <div className="relative border-2 border-dashed border-[#D71E28] rounded-2xl p-5 !mt-[56px]">
            <div className="absolute -top-[20px] left-5 bg-white px-2 py-[5px] text-[#D71E28] flex items-center gap-[10px] border border-[#A8071A] rounded-[5px]">
                <img src={couponIcon} alt="coupon" className="w-6 h-6 object-cover" />
                <span className="text-[14px] font-[500]">
                    {t("checkout.coupon.title", {
                        fallback: "Coupon Codes ({{count}})",
                        values: { count: couponList.length ?? 0 },
                    })}
                </span>
            </div>

            <div className="space-y-5 pt-5">
                {couponList.map((coupon) => {
                    const isApplied = !!applied[coupon.id];

                    return (
                        <div
                            key={coupon.id}
                            className="rounded-[8px] shadow-[0_1px_6px_0_#0000001A] bg-white p-4"
                        >
                            <p className="text-[12px] text-[#1A1A1A] xl:whitespace-nowrap">
                                {coupon.type === "percentage"
                                    ? t("checkout.coupon.percentageDescription", {
                                          fallback: "Discount {{discount}}% for all orders",
                                          values: {
                                              discount: coupon.discount ?? 0,
                                          },
                                      })
                                    : t("checkout.coupon.shippingDescription", {
                                          fallback:
                                              "Free shipping for orders with a shipping fee less than or equal to ${{threshold}}",
                                          values: {
                                              threshold: coupon.threshold ?? 0,
                                          },
                                      })}
                            </p>

                            <div className="mt-4 flex items-center justify-between">
                                <div
                                    className={`flex min-h-[57px] flex-1 items-center rounded-[46px] border border-[#E6E6E6] justify-between pl-6 pr-[10px]
                    ${isApplied ? "bg-[#F3F3F3]" : "bg-[#FFFFFF]"}`}
                                >
                                    <div className="flex gap-3">
                                        <div className="h-[19px] w-[19px] items-center overflow-hidden">
                                            <img
                                                src={ticketIcon}
                                                alt="ticket"
                                                className="h-full w-full object-cover"
                                            />
                                        </div>
                                        <span className="text-[14px] font-[500] text-[#1A1A1A]">
                                            {coupon.code}
                                        </span>
                                    </div>
                                    {isApplied ? (
                                        <button
                                            type="button"
                                            onClick={() => handleRemove(coupon.id)}
                                            className="text-[12px] font-semibold text-[#DB1A21] py-[10px] px-5"
                                        >
                                            {t("checkout.coupon.remove", "Remove")}
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => handleApply(coupon.id)}
                                            className="rounded-[43px] bg-[#DB1A21] px-5 py-2 text-[14px] font-[500] text-white transition hover:bg-[#a8071a]"
                                        >
                                            {t("checkout.coupon.apply", "Apply")}
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
