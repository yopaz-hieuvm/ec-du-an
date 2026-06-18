import hotSaleImage from "@/images/home/hot-deals/hot-sale.png";
import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import arrowRigtWhite from "@/assets/icons/arrow-right-white.svg";

const renderBannerTitle = (title) => {
    if (!title) return null;

    const [, percent = "", remainder = ""] = title.match(/^(.*?%)(.*)$/) ?? [];

    if (!percent) {
        return (
            <h3 className="block h-[76px] text-center text-[32px] font-semibold leading-[1.2]">
                {title}
            </h3>
        );
    }

    const [primary = "", ...rest] = remainder.trim().split(/\s+/);

    return (
        <h3 className="block h-[76px] text-center text-[32px] leading-[1.2]">
            <span className="text-primary font-semibold">{percent.trim()}</span>
            {primary && (
                <span className="text-dark font-semibold md:font-normal">
                    {" "}
                    {primary}
                    {rest.length > 0 && (
                        <>
                            <br />
                            {rest.join(" ")}
                        </>
                    )}
                </span>
            )}
        </h3>
    );
};

export default function BannerColumn({ banner }) {
    if (!banner) return null;

    return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden rounded-[10px] text-white shadow-lg">
            <img
                src={hotSaleImage}
                alt={banner.title ?? "Hot sale banner"}
                className="inset-0 h-full w-full object-cover"
            />
            <div className="absolute z-10 flex h-full w-full flex-col items-center gap-5 p-6 text-center">
                {banner.tagline ? (
                    <span className="block mt-9 h-[12px] w-full text-[12px] font-medium uppercase tracking-[0.03em] leading-[12px] text-dark">
                        {banner.tagline}
                    </span>
                ) : null}
                {banner.title ? renderBannerTitle(banner.title) : null}
                {banner.cta ? (
                    <a
                        href={banner.cta.href ?? "#"}
                        className="
                            group
                            inline-flex h-[46px] w-[164px]
                            items-center justify-center gap-2
                            rounded-[53px]
                            bg-white
                            text-sm font-semibold
                            text-rose-600
                            transition-all duration-200
                            hover:bg-[#A8071A]
                        "
                    >
                        <span
                            className="
                                block text-center text-[16px] font-semibold leading-[1.2]
                                text-primary
                                transition-colors
                                group-hover:text-white
                            "
                        >
                            {banner.cta.label ?? "Shop now"}
                        </span>
                        <span className="relative flex items-center">
                            <img
                                src={arrowRightRed}
                                alt="Arrow Right Red"
                                className="w-3 transition-opacity group-hover:opacity-0"
                            />
                            <img
                                src={arrowRigtWhite}
                                alt="Arrow Right White"
                                className="absolute w-3 opacity-0 transition-opacity group-hover:opacity-100"
                            />
                        </span>
                    </a>
                ) : null}
            </div>
        </div>
    );
}
