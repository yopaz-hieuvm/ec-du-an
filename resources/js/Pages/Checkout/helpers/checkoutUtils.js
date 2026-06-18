const DEFAULT_DIAL_CODE = "+855";
const DEFAULT_COUNTRY_CODE = "KH";
const DEFAULT_KH_COUNTRY = "KH";
const ZERO_DECIMAL_CURRENCIES = ["JPY", "KRW", "VND", "KHR"];

export const formatCurrency = (amount, currencyCode = "USD") => {
    if (amount == null) {
        return "";
    }

    const normalized = currencyCode === "USD" ? amount / 100 : amount;
    const decimals = ZERO_DECIMAL_CURRENCIES.includes(currencyCode) ? 0 : 2;

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currencyCode,
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
    }).format(normalized);
};

export const parseStoredPhoneNumber = (rawPhone = "", fallbackDialCode = DEFAULT_DIAL_CODE) => {
    if (!rawPhone) {
        return {
            dialCode: fallbackDialCode,
            local: "",
        };
    }

    const trimmed = rawPhone.trim();
    if (trimmed.startsWith("+")) {
        const [dialCode, ...rest] = trimmed.split(/\s+/);
        return {
            dialCode: dialCode || fallbackDialCode,
            local: rest.join(" ").trim(),
        };
    }

    if (trimmed.startsWith(fallbackDialCode)) {
        return {
            dialCode: fallbackDialCode,
            local: trimmed.slice(fallbackDialCode.length).trim(),
        };
    }

    return {
        dialCode: fallbackDialCode,
        local: trimmed,
    };
};

export const buildEmptyCustomerInfo = (countries = []) => {
    const primaryCountry = countries?.[0] ?? null;

    return {
        name: "",
        phone: "",
        phone_country_code: primaryCountry?.dialCode ?? DEFAULT_DIAL_CODE,
        email: "",
        address_line: "",
        register_account: false,
        register_password: "",
        register_password_confirmation: "",
        street: "",
        district: "",
        district_code: "",
        precinct: "",
        precinct_code: "",
        country_code: primaryCountry?.countryCode ?? DEFAULT_COUNTRY_CODE,
        province_code: "",
        province_id: null,
        city: "",
        notes: "",
        district_id: null,
        commune_id: null,
    };
};

export const hydrateSavedAddressToCustomerInfo = (
    address = {},
    countries = [],
    locationFallbacks = {}
) => {
    const base = buildEmptyCustomerInfo(countries);
    const parsedPhone = parseStoredPhoneNumber(
        address.phone ?? "",
        address.phone_country_code ?? base.phone_country_code
    );

    return {
        ...base,
        name: address.contact_name ?? base.name,
        email: address.email ?? base.email,
        phone: parsedPhone.local,
        phone_country_code: parsedPhone.dialCode,
        address_line: address.address_line ?? "",
        district: address.district_name ?? "",
        district_code: address.district_code ?? locationFallbacks.district_code ?? "",
        district_id: address.district_id ?? locationFallbacks.district_id ?? null,
        precinct: address.commune_name ?? "",
        precinct_code: address.commune_code ?? locationFallbacks.commune_code ?? "",
        commune_id: address.commune_id ?? locationFallbacks.commune_id ?? null,
        country_code: address.country ?? base.country_code ?? DEFAULT_KH_COUNTRY,
        province_code: address.province_code ?? locationFallbacks.province_code ?? "",
        province_id: address.province_id ?? locationFallbacks.province_id ?? null,
        city: address.province_name ?? "",
        street: address.address_line ?? "",
    };
};

const findShippingOption = (options = [], selectedId) => {
    if (!Array.isArray(options) || options.length === 0) {
        return null;
    }

    return options.find((option) => option.id === selectedId) ?? options[options.length - 1];
};

export const resolveSelectedShippingLabel = ({
    shippingMeta,
    localizedOptions = [],
    rawOptions = [],
    selectedId,
}) => {
    const fallbackOption = findShippingOption(rawOptions, selectedId);
    const localizedOption = findShippingOption(localizedOptions, selectedId);

    return (
        shippingMeta?.serviceName ??
        localizedOption?.label ??
        fallbackOption?.defaultTitle ??
        selectedId
    );
};

export const resolveSelectedShippingDescription = ({
    shippingMeta,
    localizedOptions = [],
    rawOptions = [],
    selectedId,
}) => {
    const fallbackOption = findShippingOption(rawOptions, selectedId);
    const localizedOption = findShippingOption(localizedOptions, selectedId);

    return (
        shippingMeta?.estimatedTime ??
        localizedOption?.description ??
        fallbackOption?.defaultDescription ??
        ""
    );
};
