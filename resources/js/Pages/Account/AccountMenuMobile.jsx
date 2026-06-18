import { useEffect, useState } from "react";
import { router, usePage } from "@inertiajs/react";
import AccountMenuItem from "@/Components/Account/AccountMenuItem";
import { useI18n } from "@/Contexts/I18nContext";
import BottomSheetDialog from "@/Components/Modals/BottomSheetDialog";
import userFallback from "@/assets/icons/user-default.png";
import accountSettingsIcon from "@/assets/icons/account-setting.svg";
import addressIcon from "@/assets/icons/address-red.svg";
import accountSettingIcon from "@/assets/icons/account-setting-red.svg";
import languageIcon from "@/assets/icons/language.svg";
import currencyIcon from "@/assets/icons/currency.svg";
import logoutIcon from "@/assets/icons/logout-red.svg";
import AccountOrdersCard from "@/Components/Account/AccountOrdersCard";
import { refreshCsrfToken } from "@/bootstrap";

const DEFAULT_CURRENCY = "USD";
const CURRENCY_OPTIONS = [
    { label: "USD", value: "USD" },
    { label: "KHR", value: "KHR" },
];

const isSupportedCurrency = (value) => CURRENCY_OPTIONS.some((option) => option.value === value);

const normalizeCurrency = (value) => {
    if (typeof value === "string") {
        const normalized = value.toUpperCase();
        return isSupportedCurrency(normalized) ? normalized : DEFAULT_CURRENCY;
    }

    return DEFAULT_CURRENCY;
};

const getCsrfToken = () =>
    document.head?.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

const renderSymbol = (symbol) => {
    if (!symbol) {
        return null;
    }

    if (typeof symbol === "string") {
        return <span className="text-base">{symbol}</span>;
    }

    return (
        <span className="flex h-[14px] w-5 items-center justify-center [&_img]:h-[14px] [&_img]:w-5">
            {symbol}
        </span>
    );
};

export default function AccountMenuMobile({ user }) {
    const { props } = usePage();
    const { language, setLanguage, availableLanguages, isPersisting, t } = useI18n();
    const initialCurrency = props?.currency;
    const isAuthenticated = Boolean(user?.id);
    const [selectedCurrency, setSelectedCurrency] = useState(() =>
        normalizeCurrency(initialCurrency)
    );
    const [isCurrencyPersisting, setIsCurrencyPersisting] = useState(false);
    const [isLanguageOpen, setIsLanguageOpen] = useState(false);
    const [isCurrencyOpen, setIsCurrencyOpen] = useState(false);
    const [pendingLanguage, setPendingLanguage] = useState(language);
    const [pendingCurrency, setPendingCurrency] = useState(selectedCurrency);

    const handleLogoutSuccess = () => {
        void refreshCsrfToken();
        window.location.reload();
    };

    useEffect(() => {
        const currency = normalizeCurrency(initialCurrency);
        setSelectedCurrency((current) => (current === currency ? current : currency));
    }, [initialCurrency]);

    return (
        <>
            <div className="space-y-5">
                <div className="flex items-center justify-between rounded-[6px] bg-white p-4 shadow-[0px_1px_4px_0px_#00000014]">
                    <div className="flex items-center gap-3">
                        <img
                            src={user.profile_photo_url || userFallback}
                            alt={t("account.mobile.userAvatarAlt", "User avatar")}
                            className="h-10 w-10 rounded-full"
                        />
                        {isAuthenticated ? (
                            <div>
                                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                                <p className="text-xs text-gray-500">{user.email}</p>
                            </div>
                        ) : null}
                    </div>

                    {isAuthenticated ? (
                        <a href={route("account.settings")}>
                            <img
                                src={accountSettingsIcon}
                                alt={t("account.navigation.settings", "Account Settings")}
                                className="h-6 w-6"
                            />
                        </a>
                    ) : (
                        <div className="grow pl-3 flex flex-col gap-[10px]">
                            <span className="font-medium">
                                {t("account.loadMessage", "Welcome to Metmall!")}
                            </span>
                            <div className="flex gap-[12px]">
                                <a
                                    href={route("login")}
                                    className="min-w-[80px] flex items-center justify-center rounded-full bg-[#FFF1F0] px-4 py-1 text-xs text-[#DB1A21]"
                                >
                                    {t("account.login", "Login")}
                                </a>
                                <a
                                    href={route("register")}
                                    className="min-w-[80px] flex items-center justify-center rounded-full border border-[#DB1A21] px-4 py-1 text-xs text-[#DB1A21]"
                                >
                                    {t("account.register", "Register")}
                                </a>
                            </div>
                        </div>
                    )}
                </div>

                <div className="space-y-3">
                    {isAuthenticated ? <AccountOrdersCard /> : null}

                    {isAuthenticated ? (
                        <AccountMenuItem
                            icon={<img src={addressIcon} className="h-5 w-5" />}
                            label={t("account.navigation.addresses", "Addresses")}
                            href={route("account.addresses")}
                        />
                    ) : null}

                    {isAuthenticated ? (
                        <AccountMenuItem
                            icon={<img src={accountSettingIcon} className="h-5 w-5" />}
                            label={t("account.navigation.settings", "Account Settings")}
                            href={route("account.settings")}
                        />
                    ) : null}

                    <AccountMenuItem
                        icon={<img src={languageIcon} className="h-5 w-5" />}
                        label={t("account.navigation.language", "Language")}
                        onClick={() => {
                            setPendingLanguage(language);
                            setIsLanguageOpen(true);
                        }}
                    />

                    <AccountMenuItem
                        icon={<img src={currencyIcon} className="h-5 w-5" />}
                        label={t("account.navigation.currency", "Currency")}
                        onClick={() => {
                            setPendingCurrency(selectedCurrency);
                            setIsCurrencyOpen(true);
                        }}
                    />

                    {isAuthenticated ? (
                        <AccountMenuItem
                            icon={<img src={logoutIcon} className="h-5 w-5" />}
                            label={t("account.navigation.logout", "Logout")}
                            danger
                            onClick={() => {
                                router.post(
                                    route("logout"),
                                    {},
                                    { onSuccess: handleLogoutSuccess }
                                );
                            }}
                        />
                    ) : null}
                </div>
            </div>

            <BottomSheetDialog
                open={isLanguageOpen}
                title={t("account.mobile.languageDialogTitle", "Please Select Language")}
                onClose={() => setIsLanguageOpen(false)}
                onConfirm={() => {
                    if (pendingLanguage === language || isPersisting) {
                        setIsLanguageOpen(false);
                        return;
                    }
                    setIsLanguageOpen(false);
                    void setLanguage(pendingLanguage);
                }}
                confirmDisabled={isPersisting}
            >
                <div className="space-y-3">
                    {availableLanguages.map((option) => (
                        <label
                            key={option.value}
                            className="flex items-center gap-3 text-sm text-gray-700"
                        >
                            <input
                                type="radio"
                                name="account-language"
                                checked={pendingLanguage === option.value}
                                onChange={() => setPendingLanguage(option.value)}
                                className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                            />
                            <span className="flex items-center gap-3">
                                {renderSymbol(option.symbol)}
                                <span>{option.label}</span>
                            </span>
                        </label>
                    ))}
                </div>
            </BottomSheetDialog>

            <BottomSheetDialog
                open={isCurrencyOpen}
                title={t("account.mobile.currencyDialogTitle", "Please Select Currency")}
                onClose={() => setIsCurrencyOpen(false)}
                onConfirm={async () => {
                    if (pendingCurrency === selectedCurrency || isCurrencyPersisting) {
                        setIsCurrencyOpen(false);
                        return;
                    }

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
                                currency: pendingCurrency,
                            }),
                        });

                        if (!response.ok) {
                            throw new Error(
                                `Currency persistence failed with status ${response.status}`
                            );
                        }

                        window.location.reload();
                    } catch (error) {
                        console.error("Failed to update currency", error);
                        setIsCurrencyPersisting(false);
                        setPendingCurrency(selectedCurrency);
                    } finally {
                        setIsCurrencyOpen(false);
                    }
                }}
                confirmDisabled={isCurrencyPersisting}
            >
                <div className="space-y-3">
                    {CURRENCY_OPTIONS.map((option) => (
                        <label
                            key={option.value}
                            className="flex items-center gap-3 text-sm text-gray-700"
                        >
                            <input
                                type="radio"
                                name="account-currency"
                                checked={pendingCurrency === option.value}
                                onChange={() => setPendingCurrency(option.value)}
                                className="h-4 w-4 border-gray-300 text-primary focus:ring-primary"
                            />
                            <span>{option.label}</span>
                        </label>
                    ))}
                </div>
            </BottomSheetDialog>
        </>
    );
}
