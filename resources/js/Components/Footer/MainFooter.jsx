import logo from "@/assets/logo-metmall.webp";
import background from "@/assets/footer-background.png";
import googlePlayImg from "@/assets/google-play.png";
import appStoreImg from "@/assets/app-store.png";
import FooterColumn from "./FooterColumn";
import { useI18n } from "@/Contexts/I18nContext";
import { usePage } from "@inertiajs/react";

export default function MainFooter() {
    const { t } = useI18n();
    const { props } = usePage();
    const isAuthenticated = Boolean(props?.auth?.user);
    const loginHref = typeof route === "function" ? route("login") : "/login";
    const accountHref = isAuthenticated
        ? typeof route === "function"
            ? route("account.overview")
            : "/account/overview"
        : loginHref;
    const orderHistoryHref = isAuthenticated
        ? typeof route === "function"
            ? route("account.orders")
            : "/account/orders"
        : loginHref;
    const wishlistHref = isAuthenticated
        ? typeof route === "function"
            ? route("wishlist.index")
            : "/wishlist"
        : loginHref;
    const orderTrackingHref = typeof route === "function" ? route("orders.track") : "/track-order";
    const contactHref = typeof route === "function" ? route("contact.index") : "/contact-us";
    const latestNewsHref = typeof route === "function" ? route("news.index") : "/news";
    const accountLinks = [
        {
            label: t("footer.account.trackOrders", "Track Orders"),
            href: orderTrackingHref,
        },
        {
            label: t("footer.account.myAccount", "My Account"),
            href: accountHref,
        },
        {
            label: t("footer.account.orderHistory", "Order History"),
            href: orderHistoryHref,
        },
        {
            label: t("footer.account.wishlist", "Wishlist"),
            href: wishlistHref,
        },
    ];
    const infoLinks = [
        {
            label: t("footer.info.story", "Our Story"),
            disabled: true,
        },
        {
            label: t("footer.info.careers", "Careers"),
            disabled: true,
        },
        {
            label: t("footer.info.privacy", "Privacy Policy"),
            disabled: true,
        },
        {
            label: t("footer.info.news", "Latest News"),
            href: latestNewsHref,
        },
        {
            label: t("footer.info.contact", "Contact Us"),
            href: contactHref,
        },
    ];
    const columns = [
        { title: t("footer.account.title", "My Account"), items: accountLinks },
        {
            title: t("footer.info.title", "Information"),
            items: infoLinks,
        },
    ];
    const contactCopy = t(
        "footer.contact.description",
        "Morbi cursus porttitor enim lobortis molestie. Duis gravida turpis dui, eget bibendum magna congue nec."
    );
    const orLabel = t("footer.contact.orLabel", "or");
    const downloadLabel = t("footer.download.title", "Download App");

    return (
        <>
            <section
                className="relative overflow-hidden text-white lg:hidden"
                style={{
                    background: "linear-gradient(180deg, #DB1A21 8.69%, #5C0011 74.95%)",
                }}
            >
                <FooterContent
                    useMobileDownloadImage
                    columns={columns}
                    contactCopy={contactCopy}
                    orLabel={orLabel}
                    downloadLabel={downloadLabel}
                />
            </section>
            <section
                className="relative hidden overflow-hidden text-white lg:block"
                style={{
                    background: "linear-gradient(180deg, #DB1A21 8.69%, #5C0011 84.4%)",
                }}
            >
                <FooterContent
                    showBackground
                    columns={columns}
                    contactCopy={contactCopy}
                    orLabel={orLabel}
                    downloadLabel={downloadLabel}
                />
            </section>
        </>
    );
}

function FooterContent({
    showBackground = false,
    useMobileDownloadImage = false,
    columns = [],
    contactCopy = "",
    orLabel = "or",
    downloadLabel = "Download App",
}) {
    return (
        <>
            {showBackground && (
                <img
                    src={background}
                    alt="Footer background"
                    className="absolute left-0 top-0 hidden h-full w-auto select-none object-contain opacity-20 mix-blend-screen lg:block"
                />
            )}
            <div className="relative mx-auto flex w-full max-w-[1320px] flex-col gap-10 px-6 py-12 lg:flex-row lg:items-start lg:justify-between lg:gap-28 lg:px-4 lg:py-14">
                <div className="space-y-6 lg:flex-[1.2]">
                    <div className="inline-flex items-center gap-2 rounded-[2.16px] lg:rounded-[10px]">
                        <span className="flex w-[130px] h-[37px] sm:w-[185px] sm:h-[52px] items-center justify-center">
                            <img
                                src={logo}
                                alt="Metmall"
                                width="185"
                                height="52"
                                className="h-full w-full object-contain"
                                loading="lazy"
                                decoding="async"
                            />
                        </span>
                    </div>

                    <p className="text-base leading-relaxed text-white/90">{contactCopy}</p>

                    <div className="flex w-full items-center gap-2 lg:gap-3 text-base text-white lg:flex-nowrap">
                        <a
                            href="tel:+855979097097"
                            className="flex h-[33px] items-center justify-center rounded-[5px] bg-[#1A1A1A] px-[10px] py-[6px] text-sm font-medium text-white shadow-[0px_1.5px_0px_#DB1A21] transition hover:bg-black sm:w-auto lg:flex-1"
                        >
                            +855.979.097.097
                        </a>
                        <span className="text-center text-sm font-medium text-white/70">
                            {orLabel}
                        </span>
                        <a
                            href="mailto:metmall@gmail.com"
                            className="flex h-[33px] items-center justify-center rounded-[5px] bg-[#1A1A1A] px-[10px] py-[6px] text-sm font-medium text-white shadow-[0px_1.5px_0px_#DB1A21] transition hover:bg-black sm:w-auto lg:flex-1"
                        >
                            metmall@gmail.com
                        </a>
                    </div>
                </div>

                <div className="grid w-full grid-cols-2 gap-8 lg:flex lg:flex-[1] lg:gap-12">
                    {columns.map((column) => (
                        <FooterColumn
                            key={column.title}
                            title={column.title}
                            items={column.items}
                        />
                    ))}
                </div>

                <div className="space-y-4 lg:border-none lg:pt-0">
                    <h3 className="text-lg font-semibold">{downloadLabel}</h3>
                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        {useMobileDownloadImage ? (
                            <div className="flex gap-5">
                                <a href="https://play.google.com/store">
                                    <img src={googlePlayImg} alt="Google Play Store" />
                                </a>
                                <a href="https://apps.apple.com">
                                    <img src={appStoreImg} alt="Apple App Store" />
                                </a>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-2">
                                <a href="https://play.google.com/store">
                                    <img src={googlePlayImg} alt="Google Play Store" />
                                </a>
                                <a href="https://apps.apple.com">
                                    <img src={appStoreImg} alt="Apple App Store" />
                                </a>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
