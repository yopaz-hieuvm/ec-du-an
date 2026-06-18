import { useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import orderTrackingBackground from "@/images/home/tracking-order/order-tracking.png";
import { useI18n } from "@/Contexts/I18nContext";

export default function OrderTrackingBanner({
    initialValue = "",
    onTrack,
    inputPlaceholder,
    buttonLabel,
}) {
    const [trackingNumber, setTrackingNumber] = useState(initialValue);
    const trackUrl = typeof route === "function" ? route("orders.track") : "/track-order";
    const { t } = useI18n();
    const heading = t("orderTracking.heading", "TRACKING YOUR ORDERS");
    const trackingLabel = t("orderTracking.label", "Tracking number");
    const placeholderText =
        inputPlaceholder ?? t("orderTracking.placeholder", "Enter the tracking number");
    const buttonText = buttonLabel ?? t("orderTracking.cta", "TRACK ORDER");

    useEffect(() => {
        setTrackingNumber(initialValue);
    }, [initialValue]);

    const handleSubmit = (event) => {
        event.preventDefault();
        const trimmedValue = trackingNumber.trim();

        if (typeof onTrack === "function") {
            onTrack(trimmedValue);
            return;
        }

        router.get(trackUrl, { order_number: trimmedValue });
    };

    return (
        <div className="mx-auto mt-10 w-full max-w-[1320px]">
            <section
                aria-labelledby="order-tracking-heading"
                className="relative flex w-full flex-col justify-center overflow-hidden bg-[#C4151C] px-6 py-8 text-white shadow-lg sm:px-10 sm:py-10 xl:rounded-[12px] xl:px-14 lg:py-12"
                style={{
                    backgroundImage: `url("${orderTrackingBackground}")`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                    backgroundRepeat: "no-repeat",
                }}
            >
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" />
                <div aria-hidden="true" className="pointer-events-none">
                    <div className="absolute -top-20 -right-16 h-48 w-48 rounded-full bg-white/20 blur-3xl" />
                    <div className="absolute -bottom-24 -left-10 h-56 w-56 rounded-full bg-black/20 blur-3xl" />
                </div>
                <div className="relative z-10 flex flex-col items-center gap-10">
                    <h3
                        id="order-tracking-heading"
                        className="text-center font-sans text-2xl font-semibold leading-[1.4] tracking-normal sm:text-[32px]"
                    >
                        {heading}
                    </h3>
                    <form
                        className="flex w-full flex-col items-center gap-5 sm:flex-row sm:flex-wrap sm:justify-center lg:flex-nowrap"
                        onSubmit={handleSubmit}
                    >
                        <label htmlFor="order-tracking-input" className="sr-only">
                            {trackingLabel}
                        </label>
                        <input
                            id="order-tracking-input"
                            type="text"
                            value={trackingNumber}
                            onChange={(event) => setTrackingNumber(event.target.value)}
                            placeholder={placeholderText}
                            className="h-[56px] w-full max-w-[917px] rounded-[12px] border border-white/20 bg-white px-5 text-base text-gray-900 placeholder:text-gray-400 shadow-sm transition focus:border-white focus:outline-none focus:ring-4 focus:ring-white/30 sm:h-[60px] sm:rounded-[5px] sm:px-[30px]"
                        />
                        <button
                            type="submit"
                            className="box-border flex h-12 min-w-[128px] items-center justify-center gap-2 rounded-[12px] bg-white px-6 py-3 text-base font-semibold uppercase tracking-[0.08em] text-primary transition hover:bg-[#f8f8f8] hover:text-secondary focus:outline-none focus:ring-4 focus:ring-white/40 sm:h-[60px] sm:min-w-[159px] sm:rounded-[5px] sm:px-6 sm:py-5 sm:text-[16px]"
                        >
                            <span className="sm:hidden">{buttonText}</span>
                            <span className="hidden sm:inline">{buttonText}</span>
                        </button>
                    </form>
                </div>
            </section>
        </div>
    );
}
