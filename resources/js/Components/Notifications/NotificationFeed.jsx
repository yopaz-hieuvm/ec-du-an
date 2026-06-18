import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, router } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";
import InfiniteLoadTrigger from "@/Components/InfiniteLoadTrigger";
import InfiniteScrollIndicator from "@/Components/InfiniteScrollIndicator";
import orderIcon from "@/assets/icons/notifications/order.svg";
import successIcon from "@/assets/icons/notifications/success.svg";
import failIcon from "@/assets/icons/notifications/fail.svg";
import discountIcon from "@/assets/icons/notifications/discount.svg";
import reviewIcon from "@/assets/icons/notifications/review.svg";
import settingIcon from "@/assets/icons/notifications/setting.svg";
import passwordIcon from "@/assets/icons/notifications/password.svg";
import verifyIcon from "@/assets/icons/notifications/verify.svg";
import noNotification from "@/assets/images/no-notification-found.png";

const iconMap = {
    order_placed: orderIcon,
    order_confirmed: orderIcon,
    order_shipped: orderIcon,
    order_delivered: orderIcon,
    order_cancellation_alert: orderIcon,
    order_cancelled: orderIcon,
    payment_successful: successIcon,
    payment_failed: failIcon,
    refund_request_approved: successIcon,
    refund_request_rejected: failIcon,
    refund_successfully_completed: successIcon,
    refund_failed: failIcon,
    price_drop_alert: discountIcon,
    flash_sale_starting_soon: discountIcon,
    new_reply_to_your_review: reviewIcon,
    account_verification_required: verifyIcon,
    password_changed: passwordIcon,
    system_maintenance_notice: settingIcon,
    default: orderIcon,
};

const resolveType = (item) => item?.type ?? "";

const getCsrfToken = () =>
    document.head?.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

const postNotificationUpdate = async (url) => {
    const csrf = getCsrfToken();

    if (!csrf) {
        console.warn("Missing CSRF token");
        return;
    }

    try {
        await fetch(url, {
            method: "POST",
            credentials: "same-origin",
            keepalive: true,
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-Requested-With": "XMLHttpRequest",
                "X-CSRF-TOKEN": csrf,
            },
        });
    } catch (error) {
        console.error("Failed to update notification state", error);
    }
};

function NotificationCard({ item }) {
    const icon = iconMap[item.template_code] ?? iconMap.default;
    const isUnread = !item.is_read;

    const actionHref = item.link || null;
    const handleClickItem = useCallback(
        async (event) => {
            if (!actionHref) {
                return;
            }
            event?.preventDefault();
            await postNotificationUpdate(route("account.notifications.read", item.id));
            router.visit(actionHref);
        },
        [actionHref, item.id]
    );

    return (
        <div
            className={[
                "relative flex flex-col gap-3 px-5 py-3",
                isUnread ? "bg-[#FFF8F7]" : "",
            ].join(" ")}
        >
            <div
                className="notification-item flex cursor-pointer items-start gap-3 sm:gap-4"
                onClick={actionHref ? handleClickItem : undefined}
                role={actionHref ? "button" : undefined}
                tabIndex={actionHref ? 0 : undefined}
            >
                <span className="flex h-[36px] w-[36px] min-w-[36px] min-h-[36px] items-center justify-center rounded-full bg-[#FFF1F0]">
                    <img src={icon} alt="" className="h-5 w-5" />
                </span>
                <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-3">
                        <h3 className="text-sm font-medium text-[#1A1A1A]">{item.title}</h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[#1A1A1A]">{item.content}</p>
                    <div className="text-[10px] font-normal text-gray-400">{item.time}</div>
                </div>
            </div>
        </div>
    );
}

const normalizeNotifications = (items = []) =>
    items.map((item) => ({
        ...item,
        type: resolveType(item),
    }));

const extractNotificationData = (input) => (Array.isArray(input) ? input : input?.data);

const buildPaginationState = (input) => ({
    currentPage: input?.meta?.current_page ?? 1,
    lastPage: input?.meta?.last_page ?? 1,
    nextPageUrl: input?.links?.next ?? null,
});

const buildTabCounts = (input) => {
    const counts = input?.tab_counts ?? {};

    return {
        all: Number(counts.all ?? 0),
        order: Number(counts.order ?? 0),
    };
};

const defaultPagination = {
    currentPage: 1,
    lastPage: 1,
    nextPageUrl: null,
};

export default function NotificationFeed({
    initialData,
    layout = "page",
    shouldAutoFetch = false,
    displayLimit = null,
    viewAllHref = null,
    showTitle = false,
}) {
    const { t } = useI18n();
    const [notifications, setNotifications] = useState(() =>
        normalizeNotifications(extractNotificationData(initialData))
    );
    const [pagination, setPagination] = useState(() =>
        initialData ? buildPaginationState(initialData) : defaultPagination
    );
    const [tabCounts, setTabCounts] = useState(() =>
        initialData ? buildTabCounts(initialData) : { all: 0, order: 0 }
    );
    const [activeTab, setActiveTab] = useState("all");
    const [isLoadingInitial, setIsLoadingInitial] = useState(!initialData && shouldAutoFetch);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const isFetchingInitialRef = useRef(false);

    useEffect(() => {
        if (!initialData) {
            return;
        }

        setNotifications(normalizeNotifications(extractNotificationData(initialData)));
        setPagination(buildPaginationState(initialData));
        setTabCounts(buildTabCounts(initialData));
    }, [initialData]);

    const refreshNotificationsCount = useCallback(
        () =>
            new Promise((resolve) => {
                router.reload({
                    only: ["notificationsCount"],
                    preserveScroll: true,
                    preserveState: true,
                    onFinish: () => resolve(),
                });
            }),
        []
    );

    const filteredNotifications = useMemo(
        () =>
            activeTab === "all"
                ? notifications
                : notifications.filter((item) => item.type === activeTab),
        [activeTab, notifications]
    );
    const limitedNotifications = useMemo(
        () =>
            displayLimit && displayLimit > 0
                ? filteredNotifications.slice(0, displayLimit)
                : filteredNotifications,
        [displayLimit, filteredNotifications]
    );

    const markAllAsRead = useCallback(async () => {
        setNotifications((current) =>
            current.map((item) => ({
                ...item,
                is_read: true,
            }))
        );

        await postNotificationUpdate(route("account.notifications.read-all"));
        await refreshNotificationsCount();
    }, [refreshNotificationsCount]);

    const canLoadMore = Boolean(pagination.nextPageUrl) && !displayLimit;

    const fetchNotifications = useCallback(async () => {
        if (isFetchingInitialRef.current) {
            return;
        }

        isFetchingInitialRef.current = true;
        setIsLoadingInitial(true);

        try {
            const targetUrl = route("account.notifications");
            const response = await fetch(targetUrl, {
                headers: {
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch notifications with status ${response.status}`);
            }

            const payload = await response.json();

            setNotifications(normalizeNotifications(extractNotificationData(payload)));
            setTabCounts(buildTabCounts(payload));
            setPagination(buildPaginationState(payload));
        } catch (error) {
            console.error("Failed to fetch notifications", error);
        } finally {
            isFetchingInitialRef.current = false;
            setIsLoadingInitial(false);
        }
    }, []);

    useEffect(() => {
        if (!shouldAutoFetch) {
            return;
        }

        void fetchNotifications();
    }, [fetchNotifications, shouldAutoFetch]);

    const loadMoreNotifications = useCallback(async () => {
        if (!canLoadMore || isLoadingMore) {
            return;
        }

        setIsLoadingMore(true);

        try {
            const nextPage = pagination.currentPage + 1;
            const targetUrl =
                pagination.nextPageUrl ?? route("account.notifications", { page: nextPage });
            const response = await fetch(targetUrl, {
                headers: {
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                },
            });

            if (!response.ok) {
                throw new Error(`Failed to fetch notifications page ${nextPage}`);
            }

            const payload = await response.json();
            const newItems = normalizeNotifications(extractNotificationData(payload));

            setNotifications((current) => [...current, ...newItems]);
            setTabCounts(buildTabCounts(payload));
            setPagination({
                currentPage: payload?.meta?.current_page ?? nextPage,
                lastPage: payload?.meta?.last_page ?? payload?.meta?.current_page ?? nextPage,
                nextPageUrl: payload?.links?.next ?? null,
            });
        } catch (error) {
            console.error("Failed to load more notifications", error);
        } finally {
            setIsLoadingMore(false);
        }
    }, [canLoadMore, isLoadingMore, pagination.currentPage, pagination.nextPageUrl]);

    const emptyTitle = t("notificationsPage.empty.title", "No notifications yet.");

    const containerClasses =
        layout === "page"
            ? "mt-6 flex flex-col gap-6 w-[100vw] sm:w-auto -ml-4 sm:ml-0"
            : "mt-[12px] flex flex-col gap-4";
    const isPanelLayout = layout === "panel";

    return (
        <div className={isPanelLayout ? "relative" : undefined}>
            {isPanelLayout ? (
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute right-6 top-[-11px] block h-0 w-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[15px] border-b-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
                />
            ) : null}
            {showTitle ? (
                <div className="pt-[16px] px-5 flex items-center justify-between">
                    <div className="mb-3 text-lg font-medium text-[#1A1A1A]">
                        {t("notificationsPage.title", "Notifications")}
                    </div>
                    <button
                        type="button"
                        onClick={markAllAsRead}
                        className="text-xs font-medium text-[#A8071A]"
                    >
                        {t("notificationsPage.markAllRead", "Mark all as read")}
                    </button>
                </div>
            ) : null}
            <div className="px-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-6 text-sm font-medium text-gray-700">
                    <button
                        type="button"
                        className={`relative inline-flex items-center gap-2 pb-2 transition ${
                            activeTab === "all"
                                ? "text-[#C91422] after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:rounded-full after:bg-[#C91422]"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                        onClick={() => setActiveTab("all")}
                    >
                        {t("notificationsPage.tabs.all", "All")}
                        {tabCounts.all > 0 ? (
                            <span className="inline-flex w-[20px] h-[20px] items-center justify-center rounded-full bg-[#FEEAEA] px-2 text-xs font-normal text-[#C91422]">
                                {tabCounts.all}
                            </span>
                        ) : null}
                    </button>
                    <button
                        type="button"
                        className={`relative inline-flex items-center gap-2 pb-2 transition ${
                            activeTab === "order"
                                ? "text-[#C91422] after:absolute after:bottom-0 after:left-0 after:h-[3px] after:w-full after:rounded-full after:bg-[#C91422]"
                                : "text-gray-500 hover:text-gray-700"
                        }`}
                        onClick={() => setActiveTab("order")}
                    >
                        {t("notificationsPage.tabs.order", "Order")}
                        {tabCounts.order > 0 ? (
                            <span className="inline-flex w-[20px] h-[20px] items-center justify-center rounded-full bg-[#FEEAEA] px-2 text-xs font-normal text-[#C91422]">
                                {tabCounts.order}
                            </span>
                        ) : null}
                    </button>
                </div>
            </div>

            <div className={containerClasses}>
                {isLoadingInitial ? (
                    <div className="py-10">
                        <InfiniteScrollIndicator />
                    </div>
                ) : limitedNotifications.length === 0 ? (
                    <div className="rounded-2xl bg-white px-4 py-10 text-center text-gray-600">
                        <img
                            src={noNotification}
                            alt={emptyTitle}
                            className="mx-auto mb-4 h-[172px] w-[172px]"
                        />
                        <p className="text-base text-[#808080]">{emptyTitle}</p>
                    </div>
                ) : (
                    <div className="flex flex-col">
                        {limitedNotifications.map((item) => (
                            <NotificationCard key={item.id} item={item} />
                        ))}
                    </div>
                )}
                {canLoadMore && !isLoadingInitial ? (
                    <InfiniteLoadTrigger
                        onVisible={loadMoreNotifications}
                        disabled={isLoadingMore}
                        className="h-4"
                    />
                ) : null}
                {isLoadingMore ? <InfiniteScrollIndicator /> : null}
            </div>
            {viewAllHref && limitedNotifications.length !== 0 ? (
                <div className="mt-4 flex justify-center border-t border-[#CCCCCC]/50 pt-5 pb-4">
                    <Link
                        href={viewAllHref}
                        className="flex items-center gap-2 text-base font-medium text-[#DB1A21]"
                    >
                        {t("notificationsPage.viewAll", "View all")}
                        <span aria-hidden="true">→</span>
                    </Link>
                </div>
            ) : null}
        </div>
    );
}
