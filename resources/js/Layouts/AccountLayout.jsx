import { usePage } from "@inertiajs/react";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import AccountSidebar from "@/Components/Account/Sidebar";
import AccountMenuMobile from "@/Pages/Account/AccountMenuMobile";
import FooterMobile from "@/Components/Account/FooterMobile";
import Background from "@/assets/background.png";
import { useI18n } from "@/Contexts/I18nContext";

export default function AccountLayout({
    title,
    subtitle,
    actions,
    active,
    children,
    showMobileMenu = true,
    showMobileFooter = true,
}) {
    const { auth } = usePage().props;
    const user = auth?.user ?? {};
    const { t } = useI18n();
    const navigation = [
        {
            label: t("account.navigation.overview", "Overview"),
            icon: "overview",
            route: "account.overview",
        },
        {
            label: t("account.navigation.orders", "Orders"),
            icon: "orders",
            route: "account.orders",
        },
        {
            label: t("account.navigation.notifications", "Notifications"),
            icon: "notifications",
            route: "account.notifications",
        },
        {
            label: t("account.navigation.addresses", "Addresses"),
            icon: "address",
            route: "account.addresses",
        },
        {
            label: t("account.navigation.settings", "Account Settings"),
            icon: "settings",
            route: "account.settings",
        },
        {
            label: t("account.navigation.logout", "Logout"),
            icon: "logout",
            route: "logout",
            method: "post",
            as: "button",
        },
    ];

    return (
        <div
            className="min-h-screen bg-white bg-start bg-repeat"
            style={{ backgroundImage: `url(${Background})`, backgroundSize: "auto" }}
        >
            <Header />

            <div className="mx-auto max-w-[1320px] px-4 py-6 lg:py-14 bg-white">
                <div className="lg:hidden">
                    {showMobileMenu ? (
                        <AccountMenuMobile user={user} />
                    ) : (
                        <div className="space-y-6">{children}</div>
                    )}
                </div>

                <div className="hidden gap-8 lg:grid lg:grid-cols-[300px_1fr]">
                    <AccountSidebar items={navigation} active={active} />

                    <div className="space-y-6 w-full overflow-auto px-2">
                        {(title || subtitle || actions) && (
                            <div className="border-b pb-5">
                                {title && (
                                    <h1 className="text-xl uppercase font-semibold">{title}</h1>
                                )}
                                {subtitle && (
                                    <p className="mt-2 text-sm text-gray-500">{subtitle}</p>
                                )}
                            </div>
                        )}

                        {children}
                    </div>
                </div>
            </div>

            <div className="hidden lg:block">
                <Footer />
            </div>
            <div className="lg:hidden mt-[85px]">{showMobileFooter && <FooterMobile />}</div>
        </div>
    );
}
