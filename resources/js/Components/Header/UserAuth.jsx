import { Fragment, useState } from "react";
import { Link } from "@inertiajs/react";
import { Menu, Transition } from "@headlessui/react";
import AccountNavIcon from "@/Components/Account/AccountNavIcon";
import userDefault from "@/assets/icons/user-default.svg";
import { useI18n } from "@/Contexts/I18nContext";
import { refreshCsrfToken } from "@/bootstrap";

export default function UserAuth({ user, userName, userInitial, loginHref, registerHref }) {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const greetingLabel = t("header.greeting", "Hello,");
    const dropdownLinks = [
        {
            label: t("header.userMenu.overview", "Overview"),
            route: "account.overview",
            icon: "overview",
        },
        {
            label: t("header.userMenu.orders", "Orders"),
            route: "account.orders",
            icon: "orders",
        },
        // {
        //     label: t("header.userMenu.notifications", "Notifications"),
        //     route: "account.notifications",
        //     icon: "notifications",
        // },
        {
            label: t("header.userMenu.addresses", "Addresses"),
            route: "account.addresses",
            icon: "address",
        },
        {
            label: t("header.userMenu.accountSettings", "Account Settings"),
            route: "account.settings",
            icon: "settings",
        },
        // {
        //     label: t("header.userMenu.vendor", "Become a vendor"),
        //     route: "account.payments",
        //     icon: "wallet",
        // },
        {
            label: t("header.userMenu.logout", "Log out"),
            route: "logout",
            icon: "logout",
            method: "post",
            as: "button",
        },
    ];

    const handleLogoutSuccess = () => {
        void refreshCsrfToken();
        window.location.reload();
    };

    return (
        <div className="flex items-center gap-6">
            {user ? (
                <Menu as="div" className="relative z-[70]">
                    <div
                        onMouseEnter={() => setOpen(true)}
                        onMouseLeave={() => setOpen(false)}
                        className="relative pb-3"
                    >
                        <div className="flex items-center gap-3 rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-200">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                                {user.profile_photo_url ? (
                                    <img
                                        src={user.profile_photo_url}
                                        alt={userName}
                                        className="h-full w-full rounded-full object-cover"
                                    />
                                ) : (
                                    userInitial
                                )}
                            </div>
                            <div className="hidden text-gray-600 sm:block sm:text-sm z-10">
                                <p className="text-gray-900 text-left text-[10px]">
                                    {greetingLabel}
                                </p>
                                <p className="truncate text-gray-900 max-w-[120px] text-left text-[12px] font-medium">
                                    {userName}
                                </p>
                            </div>
                        </div>
                        <Transition
                            as={Fragment}
                            show={open}
                            enter="transition ease-out duration-150"
                            enterFrom="transform opacity-0 scale-95"
                            enterTo="transform opacity-100 scale-100"
                            leave="transition ease-in duration-100"
                            leaveFrom="transform opacity-100 scale-100"
                            leaveTo="transform opacity-0 scale-95"
                        >
                            <Menu.Items className="absolute left-2 mt-4 w-[234px] origin-top-right overflow-visible rounded-[6px] bg-white shadow-[0px_8px_40px_0px_#0000001F] focus:outline-none before:absolute before:right-[200px] before:top-0 before:z-0 before:h-4 before:w-4 before:-translate-y-1/2 before:rotate-45 before:rounded-sm before:bg-white before:shadow-[0px_8px_40px_0px_#0000001F]">
                                <div className="mx-2 px-4 pt-[18px] pb-3 border-b-[1px]">
                                    <p className="text-sm font-medium leading-[150%] text-[#000000]">
                                        {userName}
                                    </p>
                                    {user.email && (
                                        <p className="mt-1 text-xs font-normal leading-[130%] text-[#666666]">
                                            {user.email}
                                        </p>
                                    )}
                                </div>
                                <div className="flex flex-col gap-1 px-[8px] py-[10px]">
                                    {dropdownLinks.map((item) => (
                                        <Menu.Item key={item.route}>
                                            {({ active }) => {
                                                const isLogout = item.route === "logout";
                                                const isActive =
                                                    !isLogout && route().current(item.route);
                                                const classes = [
                                                    "group flex w-full items-center gap-3 rounded-[4px] px-4 py-3 text-sm font-medium transition-colors focus-visible:outline-none",
                                                    isActive
                                                        ? "bg-[#FFF1F0] text-[#A8071A]"
                                                        : "text-[#4D4D4D] hover:bg-[#FFF1F0] hover:text-[#1F1F1F]", // Logout cũng dùng chung
                                                    !isActive && active
                                                        ? "bg-gray-50 text-[#1F1F1F]"
                                                        : "",
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ");

                                                return (
                                                    <Link
                                                        href={route(item.route)}
                                                        method={item.method}
                                                        as={item.as}
                                                        onSuccess={() => {
                                                            if (isLogout) {
                                                                handleLogoutSuccess();
                                                            }
                                                        }}
                                                        className={classes}
                                                    >
                                                        <span className="flex h-4 w-4 items-center justify-center">
                                                            <AccountNavIcon
                                                                name={item.icon}
                                                                active={isActive}
                                                            />
                                                        </span>
                                                        <span className="flex-1 text-left text-sm font-medium leading-[150%] text-gray-700 hover:text-[#A8071A]">
                                                            {item.label}
                                                        </span>
                                                    </Link>
                                                );
                                            }}
                                        </Menu.Item>
                                    ))}
                                </div>
                            </Menu.Items>
                        </Transition>
                    </div>
                </Menu>
            ) : (
                <div className="flex items-center gap-2">
                    <img src={userDefault} alt="Guest" />
                    <div>
                        <p className="text-xs text-dark">{greetingLabel}</p>
                        <div className="text-sm font-medium text-dark flex items-center gap-1">
                            <Link
                                href={
                                    loginHref ??
                                    (typeof route === "function" ? route("login") : "/login")
                                }
                                className="border-none"
                            >
                                {t("auth.signIn", "Sign In")}
                            </Link>
                            <span>/</span>
                            <Link
                                href={
                                    registerHref ??
                                    (typeof route === "function" ? route("register") : "/register")
                                }
                                className="border-none"
                            >
                                {t("auth.signUp", "Sign Up")}
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
