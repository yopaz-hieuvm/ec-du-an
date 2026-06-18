import flagCambodia from "@/assets/icons/flag-cambodia.svg";

export const CHECKOUT_COUNTRIES = [
    {
        countryCode: "KH",
        dialCode: "+855",
        labelKey: "checkout.forms.countries.cambodia",
        defaultLabel: "Cambodia",
        flag: flagCambodia,
    },
];

export const resolveCheckoutCountries = (t) =>
    CHECKOUT_COUNTRIES.map((country) => ({
        ...country,
        label: t ? t(country.labelKey, country.defaultLabel) : country.defaultLabel,
    }));
