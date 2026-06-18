import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE, normalizeSupportedLocales } from "./resources";

export const initializeI18n = ({
    locale = DEFAULT_LANGUAGE,
    supportedLocales,
    translations,
} = {}) => {
    const supported = normalizeSupportedLocales(supportedLocales);
    const fallbackLng = supported[0] ?? DEFAULT_LANGUAGE;
    const normalizedLocale = supported.includes(locale) ? locale : fallbackLng;
    const bundle = translations ?? {};

    if (!i18n.isInitialized) {
        i18n.use(initReactI18next).init({
            resources: {
                [normalizedLocale]: {
                    common: bundle,
                },
            },
            fallbackLng,
            supportedLngs: supported,
            interpolation: {
                escapeValue: false,
            },
            defaultNS: "common",
            ns: ["common"],
            load: "currentOnly",
            lng: normalizedLocale,
        });

        return;
    }

    i18n.addResourceBundle(normalizedLocale, "common", bundle, true, true);

    if (i18n.language !== normalizedLocale) {
        void i18n.changeLanguage(normalizedLocale);
    }
};

export default i18n;
