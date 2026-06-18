import { Link, usePage } from "@inertiajs/react";
import HomeIcon from "@/Components/Icons/HomeIcon";
import HeartIcon from "@/Components/Icons/HeartIcon";
import CompareIcon from "@/Components/Icons/CompareIcon";
import NotificationIcon from "@/Components/Icons/NoticationIcon";
import AccountIcon from "@/Components/Icons/AccountIcon";
import { useI18n } from "@/Contexts/I18nContext";

export default function FooterMobile() {
    const { props } = usePage();
    const { t } = useI18n();
    const isReactNativeWebView =
        typeof window !== "undefined" && Boolean(window.ReactNativeWebView);
    const items = [
        { label: t("navigation.home", "Home"), route: "home", icon: HomeIcon },
        { label: t("navigation.wishlist", "Wishlist"), route: "wishlist.index", icon: HeartIcon },
        { label: t("navigation.compare", "Compare"), route: "compare.index", icon: CompareIcon },
        {
            label: t("navigation.notifications", "Notifications"),
            route: "account.notifications",
            icon: NotificationIcon,
        },
        { label: t("navigation.account", "Account"), route: "account.overview", icon: AccountIcon },
    ];

    if (isReactNativeWebView) {
        return null;
    }

    const notificationsCount = props?.notificationsCount ?? 0;

    return (
        <nav
            className="fixed bottom-0 left-0 right-0 z-50
            rounded-t-[12px] border-t-[0.5px]
            bg-white px-[10px] pt-4 pb-7
            shadow-[1px_0px_6px_0px_#0000001A]"
        >
            <ul className="grid grid-cols-5">
                {items.map((item) => {
                    const active = route().current(item.route);
                    const Icon = item.icon;
                    const showBadge =
                        item.route === "account.notifications" && notificationsCount > 0;
                    const notificationActive = item.route === "account.notifications" && active;

                    return (
                        <li key={item.label}>
                            <Link
                                href={route(item.route)}
                                className="flex flex-col items-center gap-1 text-xs"
                            >
                                <div className="relative">
                                    <Icon
                                        className={`h-5 w-5 transition-colors
                                            ${active ? "text-[#DB1A21]" : "text-gray-400"}
                                        `}
                                        active={active}
                                    />

                                    {showBadge && (
                                        <span
                                            className={`absolute -top-1 -right-2
                                                min-w-[16px] rounded-full
                                                px-1
                                                text-[10px] text-center
                                                ${notificationActive ? "bg-[#FFFFFF] text-[#DB1A21]" : "bg-[#DB1A21] text-white"}
                                            `}
                                        >
                                            {notificationsCount > 99 ? "99+" : notificationsCount}
                                        </span>
                                    )}
                                </div>
                                <span
                                    className={
                                        active
                                            ? "font-semibold text-[#DB1A21]"
                                            : "text-xs text-[#B3B3B3] font-normal"
                                    }
                                >
                                    {item.label}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}
