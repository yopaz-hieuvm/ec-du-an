import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { I18nextProvider } from "react-i18next";
import i18n, { initializeI18n } from "@/i18n";
import { DEFAULT_LANGUAGE, normalizeSupportedLocales } from "@/i18n/resources";
import usFlag from "@/assets/images/flags/us.png";
import cambodiaFlag from "@/assets/icons/flag-cambodia.svg";

const BASE_LANGUAGE_LIST = [
    { value: "km-KH", label: "ភាសាខ្មែរ", symbol: <img src={cambodiaFlag} alt="Cambodia" /> },
    { value: "en-US", label: "English (US)", symbol: <img src={usFlag} alt="US" /> },
    // { value: "vi-VN", label: "Tiếng Việt", symbol: "🇻🇳" },
    // { value: "zh-TW", label: "繁體中文", symbol: "🇹🇼" },
    // { value: "zh-CN", label: "简体中文", symbol: "🇨🇳" },
];

export const languageList = BASE_LANGUAGE_LIST;

const I18nContext = createContext({
    language: DEFAULT_LANGUAGE,
    setLanguage: () => undefined,
    t: (key, options) => options?.fallback ?? key,
    availableLanguages: BASE_LANGUAGE_LIST,
    defaultLanguage: DEFAULT_LANGUAGE,
    isPersisting: false,
});

const resolveLocales = (locales) => normalizeSupportedLocales(locales);

const buildAvailableLanguages = (locales) => {
    const normalized = resolveLocales(locales);
    const list = normalized.map(
        (locale) =>
            BASE_LANGUAGE_LIST.find((entry) => entry.value === locale) ?? {
                value: locale,
                label: locale,
                symbol: locale.toUpperCase(),
            }
    );

    return list.length > 0 ? list : BASE_LANGUAGE_LIST;
};

const getCsrfToken = () =>
    document.head?.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

export const I18nProvider = ({
    initialLanguage,
    supportedLocales,
    translations = {},
    children,
}) => {
    const supported = useMemo(() => resolveLocales(supportedLocales), [supportedLocales]);
    const availableLanguages = useMemo(() => buildAvailableLanguages(supported), [supported]);

    const resolveLanguage = useCallback(
        (value) => {
            if (value && supported.includes(value)) {
                return value;
            }

            return supported[0] ?? DEFAULT_LANGUAGE;
        },
        [supported]
    );

    const [language, setLanguageState] = useState(() =>
        resolveLanguage(i18n.language ?? DEFAULT_LANGUAGE)
    );
    const [isPersisting, setIsPersisting] = useState(false);
    const [, forceRender] = useState(0);

    useEffect(() => {
        initializeI18n({
            locale: language,
            supportedLocales: supported,
            translations,
        });
    }, [language, supported, translations]);

    useEffect(() => {
        const normalized = resolveLanguage(initialLanguage ?? i18n.language ?? DEFAULT_LANGUAGE);

        if (normalized !== language) {
            setLanguageState(normalized);
        } else {
            forceRender((value) => value + 1);
        }
    }, [initialLanguage, language, resolveLanguage]);

    useEffect(() => {
        const handleLanguageChanged = (nextLanguage) => {
            setLanguageState(resolveLanguage(nextLanguage));
            forceRender((value) => value + 1);
        };

        i18n.on("languageChanged", handleLanguageChanged);

        return () => {
            i18n.off("languageChanged", handleLanguageChanged);
        };
    }, [resolveLanguage]);

    const persistLanguage = useCallback(async (locale) => {
        const csrf = getCsrfToken();

        if (!csrf) {
            throw new Error("Missing CSRF token");
        }

        const submissionUrl = typeof route === "function" ? route("locale.update") : "/locale";

        const response = await fetch(submissionUrl, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
                "X-CSRF-TOKEN": csrf,
                "X-Requested-With": "XMLHttpRequest",
            },
            body: JSON.stringify({ locale }),
        });

        if (!response.ok) {
            throw new Error(`Locale persistence failed with status ${response.status}`);
        }
    }, []);

    const setLanguage = useCallback(
        async (value) => {
            const normalized = resolveLanguage(value);

            if (normalized === language || isPersisting) {
                return;
            }

            const previous = language;
            setLanguageState(normalized);
            setIsPersisting(true);

            try {
                await persistLanguage(normalized);
                window.location.reload();
            } catch (error) {
                console.error("Failed to persist locale", error);
                setIsPersisting(false);
                setLanguageState(previous);
            }
        },
        [language, isPersisting, persistLanguage, resolveLanguage]
    );

    const translate = useCallback((key, options = {}) => {
        if (typeof options === "string") {
            return i18n.t(key, { defaultValue: options });
        }

        const { fallback, values, ...rest } = options;
        const translationOptions = { ...rest };

        if (fallback !== undefined) {
            translationOptions.defaultValue = fallback;
        }

        if (values) {
            Object.assign(translationOptions, values);
        }

        return i18n.t(key, translationOptions);
    }, []);

    const contextValue = useMemo(
        () => ({
            language,
            setLanguage,
            t: translate,
            availableLanguages,
            defaultLanguage: supported[0] ?? DEFAULT_LANGUAGE,
            isPersisting,
        }),
        [availableLanguages, isPersisting, language, setLanguage, supported, translate]
    );

    return (
        <I18nContext.Provider value={contextValue}>
            <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
        </I18nContext.Provider>
    );
};

export const useI18n = () => useContext(I18nContext);
