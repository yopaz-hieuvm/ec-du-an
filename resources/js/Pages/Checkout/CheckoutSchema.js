const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const getFieldLabels = (t) => ({
    name: t("checkout.forms.labels.fullName", "Full name"),
    email: t("checkout.forms.labels.email", "Email"),
    phone: t("checkout.forms.labels.phone", "Phone"),
    province_code: t("checkout.forms.labels.city", "Province/ City"),
    district_code: t("checkout.forms.labels.district", "District"),
    precinct_code: t("checkout.forms.labels.precinct", "Precinct"),
    address_line: t("checkout.forms.labels.street", "Street block, Street name, Home No."),
    register_password: t("auth.password", "Password"),
    register_password_confirmation: t("auth.confirmPasswordLabel", "Confirm password"),
});

const requiredMessageMap = {
    name: {
        key: "checkout.errors.required.fullName",
        fallback: "The full name field is required.",
    },
    email: {
        key: "checkout.errors.required.email",
        fallback: "The email field is required.",
    },
    phone: {
        key: "checkout.errors.required.phone",
        fallback: "The phone field is required.",
    },
    province_code: {
        key: "checkout.errors.required.province",
        fallback: "The province field is required.",
    },
    district_code: {
        key: "checkout.errors.required.district",
        fallback: "The district field is required.",
    },
    precinct_code: {
        key: "checkout.errors.required.commune",
        fallback: "The commune field is required.",
    },
    address_line: {
        key: "checkout.errors.required.address",
        fallback: "The address field is required.",
    },
    register_password: {
        key: "checkout.errors.required.password",
        fallback: "The password field is required.",
    },
    register_password_confirmation: {
        key: "checkout.errors.required.passwordConfirmation",
        fallback: "The password confirmation field is required.",
    },
};

export const getRequiredMessage = (t, fieldKey, fieldLabel) => {
    const required = requiredMessageMap[fieldKey];

    if (required) {
        return t(required.key, required.fallback);
    }

    return t("checkout.errors.pleaseEnter", {
        fallback: `Please enter ${fieldLabel}`,
        values: { field: fieldLabel },
    });
};

export const validateCheckoutForm = (customerInfo, t) => {
    const errors = {};
    const fieldLabels = getFieldLabels(t);

    if (!customerInfo.name?.trim()) {
        errors.name = getRequiredMessage(t, "name", fieldLabels.name);
    }
    if (!customerInfo.email?.trim()) {
        errors.email = getRequiredMessage(t, "email", fieldLabels.email);
    } else if (!EMAIL_PATTERN.test(customerInfo.email.trim())) {
        errors.email = t("checkout.errors.emailInvalid", "Invalid email address format.");
    }
    if (!customerInfo.phone?.trim()) {
        errors.phone = getRequiredMessage(t, "phone", fieldLabels.phone);
    }
    if (!customerInfo.province_code) {
        errors.province_code = getRequiredMessage(t, "province_code", fieldLabels.province_code);
    }
    if (!customerInfo.district_code) {
        errors.district_code = getRequiredMessage(t, "district_code", fieldLabels.district_code);
    }
    if (!customerInfo.precinct_code) {
        errors.precinct_code = getRequiredMessage(t, "precinct_code", fieldLabels.precinct_code);
    }
    if (!customerInfo.address_line?.trim()) {
        errors.address_line = getRequiredMessage(t, "address_line", fieldLabels.address_line);
    }
    if (customerInfo.register_account) {
        const password = customerInfo.register_password?.trim() ?? "";
        const confirm = customerInfo.register_password_confirmation?.trim() ?? "";

        if (!password) {
            errors.register_password = getRequiredMessage(
                t,
                "register_password",
                fieldLabels.register_password
            );
        } else if (password.length < 8) {
            errors.register_password = t(
                "checkout.errors.passwordMin",
                "Password must be at least 8 characters."
            );
        }

        if (!confirm) {
            errors.register_password_confirmation = getRequiredMessage(
                t,
                "register_password_confirmation",
                fieldLabels.register_password_confirmation
            );
        } else if (password && confirm !== password) {
            errors.register_password_confirmation = t(
                "checkout.errors.passwordConfirmMismatch",
                "The password field confirmation does not match."
            );
        }
    }

    return errors;
};

export const hasValidationErrors = (errors) => Object.keys(errors).length > 0;
