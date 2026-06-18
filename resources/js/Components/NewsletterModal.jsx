import { useCallback, useEffect, useRef, useState } from "react";
import { router } from "@inertiajs/react";
import Modal from "@/Components/Modal";
import { useI18n } from "@/Contexts/I18nContext";
import newsletterImage from "../../images/newletter-popup.png";

const COOKIE_NAME = "newsletter_seen";
const COOKIE_MAX_AGE_SECONDS = 30 * 24 * 60 * 60; // 30 days
const POPUP_DELAY_MS = 5000;

const hasSeenNewsletter = () => {
    if (typeof document === "undefined") {
        return true;
    }

    return document.cookie.split(";").some((cookie) => cookie.trim().startsWith(`${COOKIE_NAME}=`));
};

const setSeenCookie = () => {
    if (typeof document === "undefined") {
        return;
    }

    document.cookie = `${COOKIE_NAME}=1; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; samesite=lax`;
};

export default function NewsletterModal() {
    const { t } = useI18n();
    const [hasSeen, setHasSeen] = useState(() => hasSeenNewsletter());
    const [open, setOpen] = useState(false);
    const timerRef = useRef(null);

    const clearTimer = useCallback(() => {
        if (timerRef.current) {
            window.clearTimeout(timerRef.current);
            timerRef.current = null;
        }
    }, []);

    const scheduleOpen = useCallback(() => {
        if (hasSeen) {
            return;
        }

        clearTimer();
        timerRef.current = window.setTimeout(() => setOpen(true), POPUP_DELAY_MS);
    }, [clearTimer, hasSeen]);

    useEffect(() => {
        if (hasSeen) {
            clearTimer();
            setOpen(false);
            return;
        }

        scheduleOpen();

        return () => clearTimer();
    }, [clearTimer, hasSeen, scheduleOpen]);

    useEffect(() => {
        if (hasSeen) {
            return undefined;
        }

        const handleNavigate = () => {
            setOpen(false);
            scheduleOpen();
        };

        const unsubscribe = router.on("navigate", handleNavigate);

        return () => {
            clearTimer();

            if (typeof unsubscribe === "function") {
                unsubscribe();
            } else if (typeof router.off === "function") {
                router.off("navigate", handleNavigate);
            }
        };
    }, [clearTimer, hasSeen, scheduleOpen]);

    const markSeen = useCallback(() => {
        setSeenCookie();
        setHasSeen(true);
        setOpen(false);
    }, []);

    const handleSubmit = (event) => {
        event.preventDefault();
        markSeen();
    };

    if (hasSeen) {
        return null;
    }

    const title = t("newsletter.modalTitle", "Subscribe to Our Newsletter");
    const descriptionPrefix = t(
        "newsletter.modalDescriptionPrefix",
        "Subscribe to our newsletter and save "
    );
    const descriptionDiscount = t("newsletter.modalDescriptionDiscount", "20% money");
    const descriptionSuffix = t(
        "newsletter.modalDescriptionSuffix",
        " with the exclusive discount code today."
    );
    const placeholder = t("newsletter.placeholder", "Your email address");
    const cta = t("newsletter.cta", "Subscribe");
    const noShowLabel = t("newsletter.noShowLabel", "Do not show this window");

    return (
        <Modal
            show={open}
            onClose={markSeen}
            customMaxWidth="w-full sm:max-w-4xl"
            showClose={false}
        >
            <div className="relative overflow-hidden bg-white px-3 pt-[30px] pb-4 sm:px-6 sm:py-6 md:px-2.5 md:py-2.5 rounded-[8px]">
                <div
                    aria-hidden
                    className="absolute -left-10 top-0 h-44 w-44 rounded-full bg-primary/5 blur-3xl"
                />
                <button
                    type="button"
                    onClick={markSeen}
                    className="fixed right-3 top-3 sm:absolute sm:right-4 sm:top-4 inline-flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center rounded-full text-gray-500 transition hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 z-10"
                    aria-label={t("common.close", "Close")}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-[25px] w-[25px] sm:h-5 sm:w-5"
                        viewBox="0 0 24 24"
                    >
                        <path
                            d="M6 6l12 12M6 18L18 6"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                    </svg>
                </button>

                <div
                    className="mt-4 flex flex-col sm:mt-0 sm:grid gap-4 sm:gap-0 sm:items-center
    sm:grid-cols-[minmax(220px,260px)_1fr]
    lg:grid-cols-[minmax(260px,300px)_1fr]
    2xl:grid-cols-[354px_minmax(0,1fr)]"
                >
                    <div className="relative h-[353px] sm:h-full overflow-hidden rounded-[4px] bg-gray-50 shadow-sm">
                        <img
                            src={newsletterImage}
                            alt={t("newsletter.imageAlt", "Shopping cart with gifts")}
                            className="h-full w-full object-cover"
                            loading="lazy"
                        />
                    </div>

                    <div className="w-full px-0 sm:px-4 md:px-5 lg:px-10 xl:px-10 text-center">
                        <div className="w-full flex flex-col gap-2 sm:gap-3">
                            <h3
                                className="
                            font-semibold
                            text-[20px] leading-[150%]
                            sm:text-3xl sm:leading-[120%]
                            md:text-[40px]
                            tracking-normal
                            text-gray-900
                        "
                            >
                                {title}
                            </h3>
                            <p
                                className="
                                    font-normal
                                    text-[12px] leading-[130%]
                                    sm:text-base sm:leading-[150%]
                                    text-center
                                    text-[#999999]
                                    sm:px-3
                                "
                            >
                                <>
                                    {descriptionPrefix}
                                    <span className="font-semibold text-primary">
                                        {descriptionDiscount}
                                    </span>
                                    {descriptionSuffix}
                                </>
                            </p>
                        </div>

                        <div className="mt-4 sm:mt-6 flex w-full items-center overflow-hidden rounded-[46px] border border-gray-200 bg-white shadow-sm">
                            <label className="sr-only" htmlFor="newsletter-email">
                                {placeholder}
                            </label>
                            <input
                                id="newsletter-email"
                                type="email"
                                required
                                placeholder={placeholder}
                                className="w-full border-none bg-transparent px-[24px] py-2.5 sm:px-[24px] sm:py-[14px] text-[14px] sm:text-sm text-dark placeholder:text-[#808080] focus:outline-none focus:ring-0"
                                onKeyDown={(e) => {
                                    if (e.key === "Enter") {
                                        e.preventDefault();
                                        handleSubmit(e);
                                    }
                                }}
                            />
                            <button
                                type="button"
                                onClick={handleSubmit}
                                className="inline-flex shrink-0 items-center justify-center rounded-full bg-primary px-[24px] py-[14px] sm:px-[38px] sm:py-[14px] font-medium text-[14px] sm:text-sm leading-[150%] tracking-normal text-white transition hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/30 focus-visible:ring-offset-0"
                            >
                                {cta}
                            </button>
                        </div>

                        <label className="mt-6 sm:mt-[50px] flex items-center justify-center gap-2 text-xs sm:text-sm leading-[150%] text-gray-600">
                            <input
                                type="checkbox"
                                className="h-[20px] w-[20px] sm:h-[20px] sm:w-[20px] rounded border-gray-300 text-primary focus:ring-primary"
                                onChange={(event) => event.target.checked && markSeen()}
                            />
                            <span className="text-center">{noShowLabel}</span>
                        </label>
                    </div>
                </div>
            </div>
        </Modal>
    );
}
