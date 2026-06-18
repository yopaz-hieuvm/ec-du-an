import { Link, usePage } from "@inertiajs/react";
import AccountNavIcon from "@/Components/Account/AccountNavIcon";
import userFallback from "@/assets/icons/user-default.svg";

const getActiveItems = (active) => {
    if (Array.isArray(active)) {
        return active.filter(Boolean);
    }

    return active ? [active] : [];
};

export default function AccountSidebar({ items, active }) {
    const { auth } = usePage().props;
    const user = auth?.user ?? {};
    const activeItems = getActiveItems(active);

    const renderItem = (item) => {
        const isActive = item.route ? activeItems.includes(item.route) : false;

        const baseClasses =
            "group flex items-center gap-4 rounded-lg px-4 py-3 text-base font-medium";

        const stateClasses =
            item.variant === "danger"
                ? "text-[#CF1322] hover:bg-[#FFF1F0]"
                : isActive
                  ? "relative bg-[#FFF1F0] text-[#820014] before:absolute before:left-0 before:top-0 before:h-full before:w-[5px] before:rounded-l-md before:bg-[#CF1322]"
                  : "text-[#4D4D4D] hover:bg-gray-50 hover:text-[#1F1F1F]";

        const iconWrapper = "flex h-6 w-6 items-center justify-center";

        const badgeClass = isActive
            ? "rounded-full bg-[#820014] px-3 py-1 text-xs font-semibold text-white"
            : "rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600";

        const content = (
            <>
                <span className={iconWrapper}>
                    <AccountNavIcon name={item.icon} active={isActive} />
                </span>
                <span className="flex-1 text-left font-normal">{item.label}</span>
                {item.badge && <span className={badgeClass}>{item.badge}</span>}
            </>
        );

        if (item.route) {
            return (
                <Link
                    key={item.label}
                    href={route(item.route)}
                    method={item.method}
                    as={item.as}
                    preserveScroll
                    className={`${baseClasses} ${stateClasses}`}
                >
                    {content}
                </Link>
            );
        }

        if (item.href) {
            return (
                <a
                    key={item.label}
                    href={item.href}
                    target={item.external ? "_blank" : undefined}
                    rel={item.external ? "noreferrer" : undefined}
                    className={`${baseClasses} ${stateClasses}`}
                >
                    {content}
                </a>
            );
        }

        return (
            <span key={item.label} className={`${baseClasses} ${stateClasses}`}>
                {content}
            </span>
        );
    };

    return (
        <aside className="space-y-6">
            <div className="flex flex-col gap-5 rounded-[5px] border border-gray-100 bg-white px-5 pt-4 pb-10 shadow-[0_0_8px_0_#0000001A]">
                <div className="flex items-center gap-4">
                    <span className="flex h-[62px] w-[62px] items-center justify-center overflow-hidden rounded-full">
                        {user.profile_photo_url ? (
                            <img
                                src={user.profile_photo_url}
                                alt={user.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <img
                                src={userFallback}
                                alt="User avatar"
                                className="h-[62px] w-[62px]"
                            />
                        )}
                    </span>
                    <div className="min-w-0 h-full flex flex-col gap-2">
                        <p className="truncate text-xl font-medium text-black">{user.name}</p>
                        {user.email && (
                            <p className="truncate text-sm font-normal text-[#666666]">
                                {user.email}
                            </p>
                        )}
                    </div>
                </div>
                <nav className="flex flex-col gap-1">{items.map((item) => renderItem(item))}</nav>
            </div>
        </aside>
    );
}
