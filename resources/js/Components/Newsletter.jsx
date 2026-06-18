import facebook from "@/assets/icons/facebook.svg";
import twitter from "@/assets/icons/twitter.svg";
import pinterest from "@/assets/icons/pinterest.svg";
import instagram from "@/assets/icons/instagram.svg";
import { useI18n } from "@/Contexts/I18nContext";

const socialIcons = [
    { label: "Facebook", icon: "facebook" },
    { label: "Twitter", icon: "twitter" },
    { label: "Pinterest", icon: "pinterest" },
    { label: "Instagram", icon: "instagram" },
];

const maskStyle = (url) => ({
    WebkitMaskImage: `url(${url})`,
    maskImage: `url(${url})`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskPosition: "center",
    maskPosition: "center",
    WebkitMaskSize: "contain",
    maskSize: "contain",
});

const SocialIcon = ({ name }) => {
    const url =
        name === "facebook"
            ? facebook
            : name === "twitter"
              ? twitter
              : name === "pinterest"
                ? pinterest
                : instagram;

    return <span aria-hidden className="block h-5 w-5 bg-current" style={maskStyle(url)} />;
};

export default function Newsletter({ className = "" }) {
    const { t } = useI18n();
    const title = t("newsletter.title", "Subcribe our Newsletter");
    const description = t(
        "newsletter.description",
        "Pellentesque eu nibh eget mauris congue mattis mattis nec tellus. Phasellus imperdiet elit eu magna."
    );
    const placeholder = t("newsletter.placeholder", "Your email address");
    const subscribeLabel = t("newsletter.cta", "Subscribe");

    return (
        <section className={`bg-[#F7F7F7] py-12 ${className}`}>
            <div className="mx-auto flex max-w-[1320px] flex-col items-center gap-10 px-4 text-center lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:text-left">
                <div className="max-w-xl space-y-3">
                    <h2 className="text-2xl font-semibold text-gray-900">{title}</h2>
                    <p className="text-sm text-gray-500 sm:text-base">{description}</p>
                </div>

                <div className="flex w-full max-w-xl flex-col items-center gap-6 lg:w-full lg:max-w-none lg:flex-row lg:items-center lg:gap-6 lg:justify-end">
                    <form className="flex w-full flex-nowrap items-stretch overflow-hidden rounded-full border border-gray-200 bg-white text-left focus-within:ring-2 focus-within:ring-red-100 lg:flex-1 xl:flex-none xl:w-auto xl:max-w-[520px]">
                        <input
                            type="email"
                            placeholder={placeholder}
                            className="min-w-0 flex-1 border-none px-5 py-4 text-base text-dark placeholder:text-[#808080] outline-none focus:ring-0 sm:px-6"
                        />
                        <button
                            type="submit"
                            className="flex shrink-0 items-center justify-center rounded-full bg-[#D71E28] px-6 py-4 font-sans text-[16px] leading-[120%] tracking-normal font-semibold text-white transition hover:bg-[#b5151f] whitespace-nowrap"
                        >
                            {subscribeLabel}
                        </button>
                    </form>

                    <div className="flex items-center justify-center gap-3 lg:w-auto lg:justify-end">
                        {socialIcons.map((item) => (
                            <button
                                key={item.icon}
                                type="button"
                                className="group flex h-11 w-11 items-center justify-center rounded-full text-[#4A4A4A] transition-all duration-200 hover:bg-[#D71E28] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-200"
                                aria-label={item.label}
                            >
                                <SocialIcon name={item.icon} />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
