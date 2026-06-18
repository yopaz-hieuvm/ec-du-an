import arrowLeft from "@/assets/icons/arrow-left.svg";
import noCouponData from "@/assets/icons/no-data-coupon.svg";
import Header from "@/Components/Header";

export default function MobileCouponOverlay({ show, onClose, t }) {
    if (!show) return null;

    return (
        <div className="fixed inset-0 z-[80] flex h-[100dvh] w-full max-w-full flex-col overflow-hidden bg-white lg:hidden">
            <Header />

            <div className="flex flex-1 flex-col">
                <div className="flex items-center gap-3 px-5 py-[10px]">
                    <button
                        type="button"
                        onClick={onClose}
                        className="-ml-2 rounded-full p-2 hover:bg-[#F5F5F5]"
                    >
                        <img src={arrowLeft} alt={t("common.back", "Back")} className="h-5 w-5" />
                    </button>
                    <h2 className="flex-1 text-center text-[16px] font-medium text-gray-900">
                        {t("checkout.coupon.sectionTitle", "Coupons")}
                    </h2>
                    <span className="w-7" aria-hidden="true" />
                </div>

                <div className="px-5 w-full">
                    <div className="flex w-full min-w-0 items-center gap-3">
                        <input
                            type="text"
                            placeholder={t("checkout.coupon.placeholder", "Enter Coupon Code")}
                            className="flex-1 min-w-0 h-[40px] rounded-full border border-gray-100 px-4 text-[12px] placeholder:text-gray-200 focus:border-[#D71E28] focus:outline-none focus:ring-1 focus:ring-[#FECACA]"
                        />
                        <button
                            type="button"
                            disabled
                            className="h-[40px] min-w-[92px] cursor-not-allowed rounded-full bg-gray-50 px-5 text-[14px] font-medium text-gray-200 flex items-center justify-center"
                        >
                            {t("checkout.coupon.apply", "Apply")}
                        </button>
                    </div>
                </div>

                <div className="flex flex-1 items-center justify-center px-6">
                    <div className="flex flex-col items-center gap-3 text-center text-[#8C8C8C]">
                        <img src={noCouponData} alt="No Coupons" className="h-[86px] w-[86px]" />
                        <p className="text-xs text-gray-500">
                            {t("checkout.coupon.emptyMessage", "No coupons available.")}
                        </p>
                    </div>
                </div>

                <div className="border-t border-[#F0F0F0] bg-white px-4 py-4">
                    <div className="h-[8px]" aria-hidden />
                </div>
            </div>
        </div>
    );
}
