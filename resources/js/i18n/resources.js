export const DEFAULT_LANGUAGE = "en-US";

export const normalizeSupportedLocales = (locales) => {
    if (Array.isArray(locales) && locales.length > 0) {
        return locales;
    }

    return [DEFAULT_LANGUAGE];
};
