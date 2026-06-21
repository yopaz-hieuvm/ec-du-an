import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import question from "@/assets/icons/question.svg";
import logo from "@/assets/logo-metmall.webp";
import notificationIcon from "@/assets/icons/notification.svg";
import Search from "./Header/Search";
import UserAuth from "./Header/UserAuth";
import ActionButtons from "./Header/ActionsButton";
import { Link, usePage } from "@inertiajs/react";
import Menu from "./Menu";
import { useI18n } from "@/Contexts/I18nContext";
import useTypingPlaceholder from "@/hooks/useTypingPlaceholder";
import { getSearchPlaceholderPhrases } from "@/constants/searchPlaceholderPhrases";
import MobileHeaderBar from "./Header/MobileHeaderBar";
import MobileCategoryMenu from "./Header/MobileCategoryMenu";
import { useCartModal } from "@/Contexts/CartModalContext";
import { useCompare } from "@/Contexts/CompareContext";
import { useWishlistModal } from "@/Contexts/WishlistModalContext";
import Icon from "./Header/Icon";
import LanguageDropdown from "./LanguageDropdown";
import CurrencyDropdown from "./CurrencyDropdown";
import NotificationFeed from "@/Components/Notifications/NotificationFeed";

const DEFAULT_CURRENCY = "USD";

const currencyOptions = [
    { label: "KHR", value: "KHR" },
    { label: "USD", value: "USD" },
];

const isSupportedCurrency = (value) => currencyOptions.some((option) => option.value === value);

const normalizeCurrency = (value) => {
    if (typeof value === "string") {
        const normalized = value.toUpperCase();
        return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY;
    }

    return DEFAULT_CURRENCY;
};

const getCsrfToken = () =>
    document.head?.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

export default function Header({ user: providedUser, authLinks = {} }) {
    const { props } = usePage();
    const { language, setLanguage, t, availableLanguages, isPersisting } = useI18n();
    const user = providedUser ?? props?.auth?.user;
    const userName = user?.name ?? "Guest";
    const userInitial = user?.name?.charAt(0)?.toUpperCase() ?? "M";
    const initialCurrency = props?.currency;
    const [selectedCurrency, setSelectedCurrency] = useState(() =>
        normalizeCurrency(initialCurrency)
    );
    const [isCurrencyPersisting, setIsCurrencyPersisting] = useState(false);
    const [openDropdown, setOpenDropdown] = useState(null);
    const [isHeaderStuck, setIsHeaderStuck] = useState(false);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
    const notificationsWrapperRef = useRef(null);
    const { openCart, getItemCount } = useCartModal();
    const { items: compareItems, openComparePage } = useCompare();
    const compareCount = compareItems?.length ?? 0;
    const { items: wishlistItems } = useWishlistModal();
    const wishlistCount = wishlistItems?.length ?? 0;
    const wishlistUrl = typeof route === "function" ? route("wishlist.index") : "/wishlist";
    useEffect(() => {
        const currency = normalizeCurrency(initialCurrency);
        setSelectedCurrency((current) => (current === currency ? current : currency));
    }, [initialCurrency]);
    useEffect(() => {
        if (typeof window === "undefined") {
            return;
        }
        const handleScroll = () => {
            setIsHeaderStuck(window.scrollY > 0);
        };
        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);
    useEffect(() => {
        if (!isNotificationsOpen || typeof window === "undefined") {
            return undefined;
        }

        const handleClickOutside = (event) => {
            if (!notificationsWrapperRef.current) {
                return;
            }

            if (notificationsWrapperRef.current.contains(event.target)) {
                return;
            }

            setIsNotificationsOpen(false);
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsNotificationsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, [isNotificationsOpen]);
    const supportLead = t("header.supportLead");
    const supportMessage = t("header.supportMessage");
    const languageAria = t("header.languageAria");
    const currencyAria = t("header.currencyAria");
    const notificationsLabel = t("header.notifications");
    const placeholderPhrases = useMemo(() => getSearchPlaceholderPhrases(t), [t]);
    const searchPlaceholder = useTypingPlaceholder(placeholderPhrases);
    const notificationsCount = props?.notificationsCount ?? 0;
    const isAuthenticated = Boolean(user);
    const notificationsHref = isAuthenticated ? route("account.notifications") : route("login");
    const handleNotificationsClick = useCallback(
        (event) => {
            if (!isAuthenticated) {
                return;
            }

            event.preventDefault();
            setOpenDropdown(null);
            setIsNotificationsOpen(true);
        },
        [isAuthenticated]
    );
    const closeNotifications = useCallback(() => setIsNotificationsOpen(false), []);
    const toggleDropdown = (name) => {
        setIsNotificationsOpen(false);
        setOpenDropdown((current) => (current === name ? null : name));
    };

    const handleCurrencyChange = async (nextValue) => {
        const next = normalizeCurrency(nextValue);

        if (next === selectedCurrency || isCurrencyPersisting) {
            return;
        }

        setSelectedCurrency(next);
        setIsCurrencyPersisting(true);

        try {
            const csrf = getCsrfToken();

            if (!csrf) {
                throw new Error("Missing CSRF token");
            }
            const submissionUrl =
                typeof route === "function" ? route("currency.update") : "/currency";

            const response = await fetch(submissionUrl, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                    "X-Requested-With": "XMLHttpRequest",
                    "X-CSRF-TOKEN": csrf,
                },
                body: JSON.stringify({
                    currency: next,
                }),
            });

            if (!response.ok) {
                throw new Error(`Currency persistence failed with status ${response.status}`);
            }

            window.location.reload();
        } catch (error) {
            console.error("Failed to update currency", error);
            setIsCurrencyPersisting(false);
            setSelectedCurrency(normalizeCurrency(initialCurrency));
        }
    };

    return (
        <>
            <header
                className={`sticky top-0 z-50 bg-white ${
                    isHeaderStuck ? "shadow-sm" : "shadow-none"
                }`}
            >
                <div className="hidden border-b border-gray-100 text-sm bg-white text-[#666666] lg:block">
                    <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4 px-6 py-2">
                        <div className="flex items-center gap-1">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full shadow-sm">
                                <img src={question} alt="Question" className="h-4 w-4" />
                            </span>
                            <p className="text-xs sm:text-sm font-normal">
                                <span>{supportLead}</span> {supportMessage}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 relative">
                            <div className="relative" ref={notificationsWrapperRef}>
                                <Link
                                    href={notificationsHref}
                                    className="flex items-center gap-2 pr-4 text-xs font-medium text-[#666666] transition hover:text-gray-900 sm:text-sm"
                                    aria-label={notificationsLabel}
                                    onClick={handleNotificationsClick}
                                >
                                    <span className="relative inline-flex">
                                        <img src={notificationIcon} alt="" className="h-5 w-5" />
                                        <span className="absolute -top-1 -right-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full border-2 border-white bg-primary px-1 text-[10px] font-semibold leading-none text-white">
                                            {notificationsCount}
                                        </span>
                                    </span>
                                    <span>{notificationsLabel}</span>
                                </Link>
                                {isNotificationsOpen ? (
                                    <div className="absolute right-0 mt-3 mr-4 w-[min(590px,calc(100vw-48px))] rounded-[12px] bg-white shadow-[0px_8px_40px_0px_#0000001F] z-[80]">
                                        <NotificationFeed
                                            layout="panel"
                                            shouldAutoFetch={isNotificationsOpen}
                                            onClose={closeNotifications}
                                            displayLimit={5}
                                            viewAllHref={route("account.notifications")}
                                            showTitle
                                        />
                                    </div>
                                ) : null}
                            </div>

                            <div className="relative">
                                <LanguageDropdown
                                    language={language}
                                    availableLanguages={availableLanguages}
                                    setLanguage={setLanguage}
                                    isPersisting={isPersisting}
                                    languageAria={languageAria}
                                    open={openDropdown === "language"}
                                    onToggle={() => toggleDropdown("language")}
                                    onClose={() => setOpenDropdown(null)}
                                />
                            </div>

                            <CurrencyDropdown
                                value={selectedCurrency}
                                options={currencyOptions}
                                onSelect={handleCurrencyChange}
                                open={openDropdown === "currency"}
                                onToggle={() => toggleDropdown("currency")}
                                onClose={() => setOpenDropdown(null)}
                                currencyAria={currencyAria}
                                disabled={isCurrencyPersisting}
                                isBusy={isCurrencyPersisting}
                            />
                        </div>
                    </div>
                </div>

                <MobileHeaderBar
                    Icon={Icon}
                    user={user}
                    userName={userName}
                    userInitial={userInitial}
                    cartCount={getItemCount}
                    openCart={openCart}
                    searchPlaceholder={searchPlaceholder}
                    loginHref={authLinks?.login}
                    onOpenMenu={() => setIsMobileMenuOpen(true)}
                />

                <div className="hidden border-b border-gray-100 bg-white lg:block">
                    <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-6 px-6 py-6">
                        <Link
                            href={route("home")}
                            className="flex items-center gap-3"
                            aria-label="Metmall home"
                        >
                            <span className="flex w-[185px] h-[52px] items-center justify-center rounded-2xl">
                                <img
                                    src={logo}
                                    alt="Metmall"
                                    width="185"
                                    height="52"
                                    className="h-full w-full object-contain"
                                    decoding="async"
                                />
                            </span>
                        </Link>

                        <Search />

                        <UserAuth
                            user={user}
                            userName={userName}
                            userInitial={userInitial}
                            loginHref={authLinks?.login}
                            registerHref={authLinks?.register}
                        />

                        <ActionButtons
                            openCart={openCart}
                            cartCount={getItemCount}
                            openCompare={openComparePage}
                            compareCount={compareCount}
                            wishlistHref={wishlistUrl}
                            wishlistCount={wishlistCount}
                        />
                    </div>
                </div>
            </header>
            <MobileCategoryMenu
                open={isMobileMenuOpen}
                onClose={() => setIsMobileMenuOpen(false)}
                categories={props?.categories}
            />
            <Menu />
        </>
    );
}
