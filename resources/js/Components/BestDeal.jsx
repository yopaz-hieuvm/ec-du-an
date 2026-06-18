import { useEffect, useMemo, useState } from "react";
import { Link } from "@inertiajs/react";
import BestDealBG from "@/assets/images/best-deal-pc.png";
import BestDealMobileBG from "@/assets/images/best-deal-mobile.png";
import ArrowRight from "@/assets/icons/arrow-right-white.svg";
import { useI18n } from "@/Contexts/I18nContext";

function pad(n) {
    return String(n).padStart(2, "0");
}

function diff(now, end) {
    let delta = Math.max(0, Math.floor((end - now) / 1000));
    const hours = Math.floor(delta / 3600);
    delta -= hours * 3600;
    const mins = Math.floor(delta / 60);
    delta -= mins * 60;
    const secs = delta;
    return { hours, mins, secs };
}

export default function BestDeal({
    deadline,
    onClick,
    bgDesktop = BestDealBG,
    bgMobile = BestDealMobileBG,
    ctaHref = "#",
}) {
    const { t } = useI18n();
    const targetTs = useMemo(() => {
        if (deadline) return deadline.getTime();
        const endOfToday = new Date();
        endOfToday.setHours(23, 59, 59, 999);
        return endOfToday.getTime();
    }, [deadline]);

    const [timeLeft, setTimeLeft] = useState(() => diff(Date.now(), targetTs));

    useEffect(() => {
        const id = setInterval(() => setTimeLeft(diff(Date.now(), targetTs)), 1000);
        return () => clearInterval(id);
    }, [targetTs]);

    const [bgUrl, setBgUrl] = useState(bgDesktop);
    useEffect(() => {
        const pick = () => {
            if (typeof window === "undefined") return;
            setBgUrl(window.innerWidth < 768 ? bgMobile : bgDesktop);
        };
        pick();
        window.addEventListener("resize", pick);
        return () => window.removeEventListener("resize", pick);
    }, [bgDesktop, bgMobile]);

    const countdown = [
        { label: "HOURS", value: pad(timeLeft.hours) },
        { label: "MINS", value: pad(timeLeft.mins) },
        { label: "SECS", value: pad(timeLeft.secs) },
    ];

    const isDesktopBackground = bgUrl === bgDesktop;

    const bestDealsLabel = t("featuredProducts.bestDeals", "BEST DEALS");
    const specialProductsTitle = t("featuredProducts.specialProducts", "Special Products Deal");
    const specialProductsSubtitle = t("featuredProducts.specialProductsSubtitle", "of the Day");
    const shopNowLabel = t("featuredProducts.shopNow", "Shop now");

    return (
        <section
            onClick={onClick}
            role="button"
            className="relative h-[160px] xl:h-[508px] overflow-hidden cursor-pointer"
            style={{
                backgroundImage: `url(${bgUrl})`,
                backgroundSize: isDesktopBackground ? "contain" : "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                backgroundColor: "#FFF1F0",
            }}
        >
            {/* Content */}
            <div className="relative z-10 mx-auto flex h-full max-w-[90%] xl:max-w-4xl flex-col items-center mt-4 xl:mt-[80px] text-center">
                <p className="mb-1 xl:mb-2 text-[5px] xl:text-[16px] font-[500] text-primary uppercase">
                    {bestDealsLabel}
                </p>
                <h2 className="mb-2 xl:mb-7 text-[12px] leading-[130%] xl:text-[40px] font-[600] xl:leading-[48px]">
                    {specialProductsTitle}
                    <br className="block" /> {specialProductsSubtitle}
                </h2>

                <div className="flex items-center justify-center gap-[6px] xl:gap-2 mb-3 xl:mb-7">
                    {countdown.map((item, index) => (
                        <div key={item.label} className="flex items-center">
                            <div className=" flex w-[30px] h-[30px] xl:w-[56px] xl:h-[56px]  rounded-[2.21px] xl:rounded-[6px] bg-white  flex flex-col justify-center text-center shadow-[0_0_12px_0_#0000001A]">
                                <div className="font-medium text-[12px]  xl:text-[24px] leading-[1.5] text-center text-[#820014] ">
                                    {item.value}
                                </div>
                            </div>
                            {index < countdown.length - 1 && (
                                <span className="ml-[6px] xl:ml-2 text-[10px] xl:text-[20px] text-[#5C0011] select-none">
                                    :
                                </span>
                            )}
                        </div>
                    ))}
                </div>

                <Link
                    href={ctaHref}
                    className="inline-flex px-3 xl:px-[30px] items-center justify-center rounded-[15px] xl:rounded-[60px] text-white text-[10px] xl:text-[16px] font-[600] bg-primary py-[6px] xl:py-3 hover:bg-secondary gap-[5px] xl:gap-[11px]"
                >
                    {shopNowLabel}
                    <img
                        src={ArrowRight}
                        alt="arrow right"
                        className="h-[5px] w-[7px] md:h-[12px] md:w-[14px]"
                    />
                </Link>
            </div>
        </section>
    );
}
