import overviewIcon from "@/assets/icons/overview.svg";
import orderIcon from "@/assets/icons/order.svg";
import notificationIcon from "@/assets/icons/notifications.svg";
import addressIcon from "@/assets/icons/address.svg";
import accountSettingIcon from "@/assets/icons/account-setting.svg";
import vendorIcon from "@/assets/icons/vendor.svg";
import logoutIcon from "@/assets/icons/logout.svg";

const ICONS = {
    overview: overviewIcon,
    orders: orderIcon,
    order: orderIcon,
    notifications: notificationIcon,
    address: addressIcon,
    settings: accountSettingIcon,
    "account-setting": accountSettingIcon,
    wallet: vendorIcon,
    store: vendorIcon,
    vendor: vendorIcon,
    logout: logoutIcon,
};

const baseMaskStyle = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskSize: "contain",
    WebkitMaskSize: "contain",
    maskPosition: "center",
    WebkitMaskPosition: "center",
};

export default function AccountNavIcon({ name, active }) {
    const normalized = String(name || "").toLowerCase();
    const src = ICONS[normalized];
    const baseClass = "inline-block h-6 w-6 bg-current";
    const colorClass = active
        ? `${baseClass} text-[#820014]`
        : `${baseClass} text-gray-500 group-hover:text-[#820014]`;

    if (!src) {
        return (
            <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={colorClass}
            >
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
            </svg>
        );
    }

    return (
        <span
            className={colorClass}
            style={{
                ...baseMaskStyle,
                maskImage: `url(${src})`,
                WebkitMaskImage: `url(${src})`,
            }}
            aria-hidden="true"
        />
    );
}
