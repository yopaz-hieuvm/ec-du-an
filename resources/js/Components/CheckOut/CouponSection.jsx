import { useState } from "react";
import couponIcon from "@/assets/icons/coupon.svg";
import backgroundCoupon from "@/assets/icons/voucher.svg";
import infoCouponIcon from "@/assets/icons/info-coupon.svg";
import itemVoucherIcon from "@/assets/icons/item-voucher.svg";
import noCouponData from "@/assets/icons/no-data-coupon.svg";

const defaultIcon = itemVoucherIcon;

const noop = () => {};

export default function CouponSection({
    localizedCouponGroups = [],
    selectedCoupons = {},
    handleToggleCoupon = noop,
    toggleCouponForm = false,
    setToggleCouponForm = noop,
    errorSubmitCouponForm = false,
    setErrorSubmitCouponForm = noop,
    t = (key, fallback) => fallback ?? key,
}) {
    const [couponCode, setCouponCode] = useState("");
    const hasCoupons = localizedCouponGroups.length > 0;
    const canSubmitCoupon = couponCode.trim().length > 0;

    return (
        <>
            <div className="relative w-full rounded-[8px] border-2 border-dashed border-[#D71E28] bg-white p-5 pt-8">
                <div className="absolute -top-5 left-5 inline-flex items-center gap-2 rounded-[5px] border border-[#A8071A] bg-white px-[10px] py-[5px] text-[#D71E28] shadow">
                    <img src={couponIcon} alt="Coupon" className="h-6 w-6" />
                    <p className="text-sm font-medium">
                        {t("checkout.coupon.sectionTitle", "Coupons")}
                    </p>
                </div>
                {hasCoupons ? (
                    <div className="space-y-6">
                        {localizedCouponGroups.map((group) => (
                            <div key={group.id} className="space-y-5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-[14px] font-medium text-gray-500">
                                        {group.title}
                                    </p>
                                    <p className="text-[12px] text-[#8C8C8C]">
                                        {t(
                                            "checkout.coupon.maxApplicationLabel",
                                            "Maximum application: {{count}}",
                                            {
                                                count: group.maxApplications,
                                            }
                                        ).replace("{{count}}", group.maxApplications)}
                                    </p>
                                </div>
                                <div>
                                    {group.coupons.map((coupon) => {
                                        const isSelected = selectedCoupons[group.id] === coupon.id;
                                        const disabled = Boolean(coupon.disabled);
                                        const iconSrc = coupon.icon ?? group.icon ?? defaultIcon;

                                        return (
                                            <div
                                                key={coupon.id}
                                                className={`relative inline-block h-[112px] w-[454px] ${
                                                    disabled ? "opacity-70" : ""
                                                }`}
                                            >
                                                <img
                                                    src={backgroundCoupon}
                                                    alt=""
                                                    className="block h-auto w-full"
                                                />

                                                <div className="absolute inset-0 mt-2 flex items-center py-[16px] pl-[30px] pr-[16px]">
                                                    <div className="flex min-w-[220px] flex-1 items-center justify-between gap-4">
                                                        <div className="flex h-[72px] w-[72px] flex-shrink-0 items-center justify-center">
                                                            <img
                                                                src={iconSrc}
                                                                alt={coupon.label}
                                                                className="h-full w-full object-contain"
                                                            />
                                                        </div>
                                                        <div className="h-full w-[278px]">
                                                            <div className="flex items-start justify-between">
                                                                <div>
                                                                    <p className="text-[16px] font-[600] uppercase text-gray-600">
                                                                        {coupon.label}
                                                                    </p>
                                                                    <p className="text-[12px] text-gray-600">
                                                                        {coupon.minSpendLabel}
                                                                    </p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    className="flex h-5 w-5"
                                                                    title={t(
                                                                        "checkout.coupon.info",
                                                                        "Coupon Info"
                                                                    )}
                                                                >
                                                                    <img
                                                                        src={infoCouponIcon}
                                                                        alt="Info"
                                                                        className="h-5 w-5 object-contain"
                                                                    />
                                                                </button>
                                                            </div>

                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <p className="text-[12px] text-gray-600">
                                                                        {coupon.validFromLabel}
                                                                    </p>
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() =>
                                                                        handleToggleCoupon(
                                                                            group.id,
                                                                            coupon.id,
                                                                            disabled
                                                                        )
                                                                    }
                                                                    className={`rounded-[4px] px-[16px] py-[5px] text-[14px] font-[600] transition ${
                                                                        isSelected
                                                                            ? "border border-[#D71E28] text-[#D71E28]"
                                                                            : "bg-[#D71E28] text-white hover:bg-[#a8071a]"
                                                                    } ${
                                                                        disabled
                                                                            ? "pointer-events-none opacity-60"
                                                                            : ""
                                                                    }`}
                                                                >
                                                                    {isSelected
                                                                        ? t(
                                                                              "checkout.coupon.remove",
                                                                              "Remove"
                                                                          )
                                                                        : t(
                                                                              "checkout.coupon.apply",
                                                                              "Apply"
                                                                          )}
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                                {group.viewMoreText ? (
                                    <div className="flex justify-center text-[14px] text-[#A8071A]">
                                        {group.viewMoreText.replace(
                                            "{{count}}",
                                            group.viewMoreCount
                                        )}
                                    </div>
                                ) : null}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 text-center text-[#8C8C8C]">
                        <img src={noCouponData} alt="No Coupons" className="h-[86px] w-[86px]" />
                        <p className="text-xs text-gray-500">
                            {t("checkout.coupon.emptyMessage", "No coupons available.")}
                        </p>
                    </div>
                )}
            </div>

            <div className="flex flex-col items-start">
                <button
                    type="button"
                    onClick={() => {
                        setToggleCouponForm(!toggleCouponForm);
                        setErrorSubmitCouponForm(false);
                        setCouponCode("");
                    }}
                    className="text-[#A8071A] text-[14px] font-[500] leading-[150%] underline decoration-solid decoration-[1px] hover:cursor-pointer flex"
                >
                    {t("checkout.coupon.toggleLabel", "You have a coupon code?")}
                </button>
                {toggleCouponForm && (
                    <div className="mt-[18px] flex w-full flex-col gap-[10px]">
                        <div className="flex w-full gap-3">
                            <input
                                type="text"
                                value={couponCode}
                                onChange={(event) => {
                                    setCouponCode(event.target.value);
                                    if (errorSubmitCouponForm) {
                                        setErrorSubmitCouponForm(false);
                                    }
                                }}
                                placeholder={t("checkout.coupon.placeholder", "Enter Coupon Code")}
                                className="flex-1 !rounded-[46px] border border-[#E6E6E6] px-6 py-[10px]"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    if (!canSubmitCoupon) return;
                                    setErrorSubmitCouponForm(true);
                                }}
                                disabled={!canSubmitCoupon}
                                className={`rounded-full px-8 py-[14px] font-medium text-white transition ${
                                    canSubmitCoupon
                                        ? "bg-[#DB1A21] hover:bg-[#a8071a]"
                                        : "bg-gray-100 text-white cursor-not-allowed"
                                }`}
                            >
                                {t("checkout.coupon.apply", "Apply")}
                            </button>
                        </div>
                        {errorSubmitCouponForm && (
                            <span className="text-[14px] text-[#DB1A21]">
                                {t("checkout.coupon.invalid", "This coupon is invalid or expired!")}
                            </span>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
