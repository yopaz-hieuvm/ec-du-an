import { useMemo } from "react";
import { resolveCheckoutCountries } from "@/Components/CheckOut/checkoutCountries";
import { paymentMethodGroups, paymentMethods } from "../constants/paymentMethods";
import { shippingOptions } from "../constants/shippingOptions";

export default function useCheckoutOptions(t) {
    const countries = useMemo(() => resolveCheckoutCountries(t), [t]);
    const shippingLabelText = t("checkout.orderSummary.shippingFee", "Shipping fee:");

    const localizedPaymentMethods = useMemo(
        () =>
            paymentMethods.map((method) => ({
                ...method,
                label: t(method.labelKey, method.defaultLabel),
                description: method.descriptionKey
                    ? t(method.descriptionKey, method.defaultDescription)
                    : null,
            })),
        [t]
    );

    const localizedPaymentGroups = useMemo(
        () =>
            paymentMethodGroups
                .map((group) => ({
                    ...group,
                    title: t(group.titleKey, group.defaultTitle),
                    methods: localizedPaymentMethods.filter((method) => method.group === group.id),
                }))
                .filter((group) => group.methods.length > 0),
        [localizedPaymentMethods, t]
    );

    const localizedShippingOptions = useMemo(
        () =>
            shippingOptions.map((option) => ({
                ...option,
                label: t(option.titleKey, option.defaultTitle),
                description: t(option.descriptionKey, option.defaultDescription),
            })),
        [t]
    );

    return {
        countries,
        localizedPaymentGroups,
        localizedShippingOptions,
        shippingLabelText,
    };
}
