import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import FooterMobile from "@/Components/Account/FooterMobile";
import homeIcon from "@/assets/icons/home.svg";
import breadCumbIcon from "@/assets/icons/breadcumb.svg";
import { Head, Link } from "@inertiajs/react";
import Background from "@/assets/background.png";
import { getBreadcrumbTitle } from "@/utils/breadcrumbs";

const normalizeItem = (item) => {
    if (!item) {
        return null;
    }

    const label = typeof item.label === "string" ? item.label.trim() : "";

    if (!label) {
        return null;
    }

    const href = typeof item.href === "string" && item.href.length > 0 ? item.href : null;

    return { label, href };
};

export default function StorefrontLayout({
    // title,
    breadcrumbs = [],
    hideBreadcrumbs = false,
    wrapperClassName = "",
    contentClassName = "",
    showMobileFooterNav = false,
    showFooterSectionsOnMobile = true,
    footerNewsletterClassName = "",
    footerClassName = "",
    headerProps = {},
    children,
}) {
    const normalizedBreadcrumbs = Array.isArray(breadcrumbs)
        ? breadcrumbs.map(normalizeItem).filter(Boolean)
        : [];
    const resolvedBreadcrumbs = hideBreadcrumbs ? [] : normalizedBreadcrumbs;
    const hasBreadcrumbs = resolvedBreadcrumbs.length > 0;
    const breadcrumbTitle = getBreadcrumbTitle(normalizedBreadcrumbs);

    return (
        <>
            <div
                className={`flex min-h-screen flex-col bg-start bg-repeat ${wrapperClassName}`}
                style={{ backgroundImage: `url(${Background})`, backgroundSize: "auto" }}
            >
                <Header {...headerProps} />

                {hasBreadcrumbs && (
                    <nav className="bg-white">
                        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center gap-3 px-4 py-4 text-sm lg:px-6">
                            {resolvedBreadcrumbs.map((item, index) => {
                                const isFirst = index === 0;
                                const isLast = index === resolvedBreadcrumbs.length - 1;
                                const shouldHideLabel = isFirst;
                                const content = (
                                    <div
                                        className={`flex items-center text-base font-medium ${isFirst ? "gap-0" : "gap-2"}`}
                                        aria-label={
                                            shouldHideLabel ? item.label || "Home" : undefined
                                        }
                                    >
                                        {isFirst ? (
                                            <img src={homeIcon} alt="Home" className="h-6 w-6" />
                                        ) : (
                                            <img
                                                src={breadCumbIcon}
                                                alt=""
                                                aria-hidden="true"
                                                className="h-3 w-auto"
                                            />
                                        )}
                                        {!shouldHideLabel && (
                                            <span
                                                className={`${
                                                    isLast
                                                        ? "font-semibold text-primary"
                                                        : "text-[#666666]"
                                                }`}
                                            >
                                                {item.label}
                                            </span>
                                        )}
                                    </div>
                                );

                                if (!isLast && item.href) {
                                    return (
                                        <Link key={`${item.label}-${index}`} href={item.href}>
                                            {content}
                                        </Link>
                                    );
                                }

                                return <div key={`${item.label}-${index}`}>{content}</div>;
                            })}
                        </div>
                    </nav>
                )}

                <div
                    className={`flex-1 ${contentClassName} ${
                        showMobileFooterNav ? "pb-2 lg:pb-0" : ""
                    }`}
                >
                    {children}
                </div>
                <Footer
                    showSectionsOnMobile={showFooterSectionsOnMobile}
                    newsletterClassName={footerNewsletterClassName}
                    showMobileFooterNav={showMobileFooterNav}
                    footerClassName={footerClassName}
                />
                {showMobileFooterNav ? (
                    <div className="lg:hidden">
                        <FooterMobile />
                    </div>
                ) : null}
            </div>
            {breadcrumbTitle ? <Head title={breadcrumbTitle} /> : null}
        </>
    );
}
