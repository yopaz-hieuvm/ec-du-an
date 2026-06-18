import iconBackground from "@/images/home/service-hightlights/icon.png";
import iconBackgroundHover from "@/images/home/service-hightlights/icon-background-hover.png";
import truckIcon from "@/images/home/service-hightlights/truck.svg";
import headsetIcon from "@/images/home/service-hightlights/headphone.svg";
import cartIcon from "@/images/home/service-hightlights/cart.svg";
import boxIcon from "@/images/home/service-hightlights/box.svg";
import { useI18n } from "@/Contexts/I18nContext";

const highlightDefaults = [
    {
        id: "freeShipping",
        fallbackTitle: "Free Shipping",
        fallbackDescription: "Free shipping with discount",
        image: truckIcon,
    },
    {
        id: "greatSupport",
        fallbackTitle: "Great Support 24/7",
        fallbackDescription: "Instant access to Contact",
        image: headsetIcon,
    },
    {
        id: "securePayment",
        fallbackTitle: "100% Secure Payment",
        fallbackDescription: "We ensure your money is safe",
        image: cartIcon,
    },
    {
        id: "moneyBack",
        fallbackTitle: "Money-Back Guarantee",
        fallbackDescription: "30 days money-back",
        image: boxIcon,
    },
];

export default function ServiceHighlights() {
    const { t } = useI18n();
    const items = highlightDefaults.map((feature) => ({
        title: t(`serviceHighlights.${feature.id}.title`, feature.fallbackTitle),
        description: t(`serviceHighlights.${feature.id}.description`, feature.fallbackDescription),
        image: feature.image,
    }));

    return (
        <section className="py-0 lg:py-14">
            <div className="mx-auto max-w-[1320px] px-4">
                <div className="grid grid-cols-2 gap-[15px] sm:gap-6 lg:grid-cols-4">
                    {items.map((item) => (
                        <div
                            key={item.title}
                            className="group flex w-full min-h-[121px] flex-col items-center  rounded-[5.25px] bg-white px-[5px] py-[20px] text-center shadow-[0px_8px_40px_rgba(0,38,3,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0px_0px_12px_rgba(219,26,33,0.32)] sm:min-h-0 sm:rounded-[10px] sm:px-10 sm:py-10 "
                        >
                            <div className="relative mx-auto flex h-[36.8px] w-[36.8px] items-center justify-center  lg:h-20 lg:w-20 lg:rounded-none">
                                <img
                                    src={iconBackground}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-contain transition-opacity duration-300 group-hover:opacity-0"
                                />
                                <img
                                    src={iconBackgroundHover}
                                    alt=""
                                    className="absolute inset-0 h-full w-full object-contain opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                                />
                                <div className="relative flex h-16 w-16 items-center justify-center ">
                                    {item.image ? (
                                        <img
                                            src={item.image}
                                            alt=""
                                            className="h-[18px] w-[18px]  object-contain transition duration-300 group-hover:[filter:brightness(0)_invert(1)] lg:h-10 lg:w-10"
                                        />
                                    ) : (
                                        <span />
                                    )}
                                </div>
                            </div>
                            <h3 className="mt-[10px] mb-[4.2px] font-sans text-[11px] font-semibold leading-[120%] tracking-normal text-center text-gray-900 lg:mt-4 lg:mb-2 lg:text-[18px] lg:leading-[150%] lg:tracking-normal">
                                {item.title}
                            </h3>
                            <p className="font-sans text-[9px] font-normal leading-[130%] tracking-normal text-center text-gray-500 lg:text-[14px] lg:leading-[150%]">
                                {item.description}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
