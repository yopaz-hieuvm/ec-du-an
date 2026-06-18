import Modal from "@/Components/Modal";
import { QRCodeSVG } from "qrcode.react";
import KhqrIcon from "@/assets/icons/payment-khqr.svg";
import useQrPaymentState from "../hooks/useQrPaymentState";
import DownloadQR from "@/assets/icons/download-qr.svg";
import Clock from "@/assets/icons/clock.svg";
import ArrowLeft from "@/assets/icons/arrow-left-white.svg";
import Khqr from "@/assets/icons/KHQR.svg";

export default function CheckoutQRModal({
    t,
    show,
    onClose,
    qrPayment,
    subtotalLabel,
    grandTotalLabel,
    qrAmountLabel,
    appNameLabel,
    shippingLabel,
    shippingCostLabel,
}) {
    const { qrValue, qrCountdown, qrSvgRef, handleDownloadQr } = useQrPaymentState(qrPayment);
    const amountLabel = qrAmountLabel ?? qrPayment?.amountFormatted;

    return (
        <Modal
            show={show}
            customMaxWidth="w-full max-w-[360px] mx-auto sm:max-w-[980px]"
            onClose={onClose}
        >
            <div className="relative overflow-hidden rounded-[20px] bg-[#F9FAFB] px-6 pb-8 pt-6 text-center lg:px-8">
                <div className="mb-6 flex items-center gap-3 text-left">
                    <span className="flex h-6 w-6 lg:h-10 lg:w-10 items-center justify-center rounded-full">
                        <img
                            src={KhqrIcon}
                            alt={t("checkout.qr.title", "Payment with KHQR")}
                            className="h-full w-full"
                        />
                    </span>
                    <div>
                        <p className="text-[16px] lg:text-[20px] font-semibold text-gray-900">
                            {t("checkout.qr.title", "Payment with KHQR")}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col items-center gap-4 lg:gap-7">
                    <div className="relative w-full max-w-[191px] lg:max-w-[273px] aspect-[273/396]">
                        <div className="absolute inset-0 rounded-[24px] bg-white shadow-xl overflow-hidden">
                            <div className="relative h-[33px] lg:h-[47px] bg-[#E21A1A]">
                                <div className="absolute left-1/2 top-[11px] lg:top-[16px] -translate-x-1/2 text-white font-bold text-[22px] tracking-widest">
                                    <img
                                        src={Khqr}
                                        alt="KHQR"
                                        className="h-[10px] lg:h-[15px] w-auto mx-auto"
                                    />
                                </div>
                                <div className="absolute right-0 bottom-[-8px] lg:bottom-[-11px] h-[16px] w-[16px] lg:w-[22px] lg:h-[22px] bg-red-600 skew-y-[45deg]" />
                            </div>
                            <div className="absolute left-0 right-0 top-[95px] lg:top-[130px] h-px bg-[repeating-linear-gradient(90deg,rgba(156,163,175,0.8)_0_8px,transparent_8px_16px)]" />
                        </div>

                        <div className="absolute inset-0 flex flex-col">
                            <div className="ml-[27px] lg:ml-[39px] mt-[47px] lg:mt-[66px] text-left">
                                <div className="text-[10px] lg:text-sm">{appNameLabel}</div>
                                <p className="text-[16px] lg:text-[24px] lg:leading-[32px] font-semibold text-[#111827]">
                                    {amountLabel}
                                </p>
                            </div>

                            <div className="mt-7 lg:mt-10 flex flex-1 items-start justify-center">
                                {qrPayment?.qrData && qrValue ? (
                                    <>
                                        <div className="hidden lg:block">
                                            <QRCodeSVG ref={qrSvgRef} value={qrValue} size={197} />
                                        </div>
                                        <div className="lg:hidden">
                                            <QRCodeSVG ref={qrSvgRef} value={qrValue} size={138} />
                                        </div>
                                    </>
                                ) : (
                                    <p className="mt-6 text-center text-sm text-[#A8071A]">
                                        {t(
                                            "checkout.qr.unavailable",
                                            "QR data is not available. Please try again."
                                        )}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>

                    <p className="text-[14px] lg:text-[16px] max-w-[305px] lg:max-w-[368px] text-[#878787]">
                        {t(
                            "checkout.qr.description",
                            "Scan with Bakong App or Mobile Banking app that supports KHQR"
                        )}
                    </p>

                    <div className="flex flex-col items-center gap-4">
                        <button
                            type="button"
                            onClick={handleDownloadQr}
                            disabled={!qrPayment?.qrData}
                            className={`flex items-center gap-3 rounded-[10px] border px-6 py-2 lg:px-9 lg:py-[11px] text-sm transition ${
                                qrPayment?.qrData
                                    ? "border-[#E5E7EB] bg-white text-[#D71E28] hover:bg-[#FBECEE]"
                                    : "cursor-not-allowed border-[#F3F4F6] bg-[#F9FAFB] text-[#9CA3AF]"
                            }`}
                        >
                            <img
                                src={DownloadQR}
                                alt={t("checkout.qr.download", "Download QR")}
                                className="h-5 w-5 lg:h-7 lg:w-7"
                            />
                            <span className="text-[#ED1C24] text-sm lg:text-[16px]">
                                {t("checkout.qr.download", "Download QR")}
                            </span>
                        </button>
                        {qrCountdown ? (
                            <div className="flex items-center gap-2 text-[16px] text-[#5C0011]">
                                <img src={Clock} alt="Clock" className="h-4 w-4" />
                                <div className="mt-1">{qrCountdown}</div>
                            </div>
                        ) : null}
                    </div>

                    <div className="w-full max-w-[423px] rounded-[6px] bg-[#F6F6F6] p-5 text-left">
                        <div className="flex items-center justify-between text-sm lg:text-[16px] text-[#282828]">
                            <span>{t("checkout.orderSummary.subtotal", "Subtotal")}</span>
                            <span className="text-right text-[#111827]">{subtotalLabel}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-sm lg:text-[16px] text-[#282828]">
                            <span>{shippingLabel}</span>
                            <span className="text-right text-[#111827]">
                                {shippingCostLabel ?? t("checkout.qr.fee", "Free")}
                            </span>
                        </div>
                        <div className="my-3 h-px w-full border-t border-dashed border-[#E5E7EB]" />
                        <div className="flex items-center justify-between text-base lg:text-[18px] font-semibold text-[#282828]">
                            <span className="uppercase">
                                {t("checkout.orderSummary.total", "TOTAL")}
                            </span>
                            <span className="text-right">{grandTotalLabel}</span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="w-full lg:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-[12px] lg:py-[14px] text-sm font-medium text-white transition hover:bg-[#b3151c]"
                    >
                        <img src={ArrowLeft} alt="Back to Checkout" className="h-5 w-5" />
                        {t("checkout.qr.backToCheckout", "Back to Checkout")}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
