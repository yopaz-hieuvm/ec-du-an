import { Head, useForm } from "@inertiajs/react";
import { useEffect, useState } from "react";
import AuthLayout from "@/Layouts/AuthLayout";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
import AuthTextLink from "@/Pages/Auth/components/AuthTextLink";
import backgroundAccount from "@/assets/images/background-account.jpg";
import flagCambodia from "@/assets/icons/flag-cambodia.svg";
import SocialButton from "@/Pages/Auth/components/SocialButton";
import PhoneNumberInput from "@/Pages/Auth/components/PhoneNumberInput";
// import VendorTextField from "@/Pages/Auth/components/VendorTextField";
import { useI18n } from "@/Contexts/I18nContext";
import { refreshCsrfToken } from "@/bootstrap";

const PHONE_COUNTRIES = [{ code: "+855", label: "Cambodia", flag: flagCambodia }];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Register() {
    const { t, language } = useI18n();
    const { data, setData, post, processing, errors, reset } = useForm({
        name: "",
        email: "",
        phone: "",
        phone_country_code: "+855",
        account_type: "customer",
        shop_name: "",
        shop_url: "",
        shop_phone: "",
        password: "",
        password_confirmation: "",
        locale: language,
    });
    const [agreePolicy, setAgreePolicy] = useState(false);
    const [emailClientError, setEmailClientError] = useState("");
    const accountExistsMessage = t(
        "auth.emailAccountExists",
        "Account already exists. Please try another one."
    );
    const emailError = emailClientError || errors.email;

    const submit = (e) => {
        e.preventDefault();

        const invalidEmailFormat = Boolean(data.email) && !EMAIL_PATTERN.test(data.email);
        if (invalidEmailFormat) {
            setEmailClientError(accountExistsMessage);
            return;
        }

        post(route("register"), {
            onSuccess: () => {
                void refreshCsrfToken();
            },
            onFinish: () => reset("password", "password_confirmation"),
        });
    };

    useEffect(() => {
        setData("locale", language);
    }, [language, setData]);

    const handleEmailChange = (value = "") => {
        setData("email", value);

        if (!value) {
            setEmailClientError("");
            return;
        }

        if (!EMAIL_PATTERN.test(value)) {
            setEmailClientError(accountExistsMessage);
            return;
        }

        setEmailClientError("");
    };

    return (
        <>
            <Head title={t("auth.register.headTitle", "Register")} />
            <AuthLayout
                title={t("auth.register.title", "Register an account")}
                backgroundImage={backgroundAccount}
                breadcrumbs={[
                    { label: t("common.home", "Home"), href: "/" },
                    { label: t("auth.register.breadcrumb", "Register") },
                ]}
            >
                <form onSubmit={submit} className="space-y-6">
                    <AuthInputField
                        id="name"
                        label={t("auth.register.fullName", "Full name")}
                        value={data.name}
                        required
                        onChange={(e) => setData("name", e.target.value)}
                        placeholder={t("auth.register.fullNamePlaceholder", "Full name")}
                        autoComplete="name"
                        error={errors.name}
                        icon="user"
                    />

                    <AuthInputField
                        id="email"
                        label={t("auth.email", "Email")}
                        type="text"
                        value={data.email}
                        required
                        onChange={(e) => handleEmailChange(e.target.value)}
                        placeholder={t("auth.emailPlaceholder", "Email address")}
                        autoComplete="username"
                        inputMode="email"
                        error={emailError}
                        icon="mail"
                    />

                    <PhoneNumberInput
                        id="phone"
                        label={t("auth.register.phoneOptional", "Phone number (Optional)")}
                        value={data.phone}
                        onChange={(value) => setData("phone", value)}
                        countryCode={data.phone_country_code}
                        onCountryChange={(code) => setData("phone_country_code", code)}
                        countries={PHONE_COUNTRIES}
                        error={errors.phone}
                    />

                    <AuthInputField
                        id="password"
                        label={t("auth.password", "Password")}
                        type="password"
                        required
                        value={data.password}
                        onChange={(e) => setData("password", e.target.value)}
                        placeholder={t(
                            "auth.register.createPasswordPlaceholder",
                            "Create a strong password"
                        )}
                        autoComplete="new-password"
                        error={errors.password}
                        icon="lock"
                    />

                    <AuthInputField
                        id="password_confirmation"
                        label={t("auth.confirmPasswordLabel", "Confirm password")}
                        type="password"
                        required
                        value={data.password_confirmation}
                        onChange={(e) => setData("password_confirmation", e.target.value)}
                        placeholder={t("auth.confirmPasswordPlaceholder", "Confirm password")}
                        autoComplete="new-password"
                        error={errors.password_confirmation}
                        icon="lock"
                    />

                    {/* <div className="flex flex-col gap-4">
                        <p className="text-base font-normal text-[#999999]">
                            {t("auth.register.registerAs", "Register as")}
                        </p>
                        <div className="flex flex-wrap gap-4 text-sm font-normal text-[#666666]">
                            <label className="inline-flex items-center gap-3">
                                <input
                                    type="radio"
                                    name="account_type"
                                    value="customer"
                                    checked={data.account_type === "customer"}
                                    onChange={(e) => setData("account_type", e.target.value)}
                                    className="h-5 w-5 text-[#D71E28] focus:ring-[#D71E28]"
                                />
                                {t("auth.register.asCustomer", "I am a customer")}
                            </label>
                            <label className="inline-flex items-center gap-3">
                                <input
                                    type="radio"
                                    name="account_type"
                                    value="vendor"
                                    checked={data.account_type === "vendor"}
                                    onChange={(e) => setData("account_type", e.target.value)}
                                    className="h-5 w-5 text-[#D71E28] focus:ring-[#D71E28]"
                                />
                                {t("auth.register.asVendor", "I am a vendor")}
                            </label>
                        </div>
                    </div>

                    {data.account_type === "vendor" && (
                        <>
                            <VendorTextField
                                id="shop_name"
                                label={t("auth.register.shopName", "Shop Name")}
                                value={data.shop_name}
                                onChange={(e) => setData("shop_name", e.target.value)}
                                placeholder={t("auth.register.shopNamePlaceholder", "Shop Name")}
                                required
                                error={errors.shop_name}
                            />
                            <div className="space-y-2">
                                <label
                                    htmlFor={"shop_url"}
                                    className="text-[16px] font-normal text-[#999999]"
                                >
                                    {t("auth.register.shopUrl", "Shop URL")}
                                    <span className="ms-1 text-primary" aria-hidden="true">
                                        *
                                    </span>
                                </label>
                                <div
                                    className={`h-[52px] flex items-center rounded-[6px] border border-[#E6E6E6] focus-within:ring-[#FDEDED]
                                    bg-white shadow-sm focus-within:ring-4`}
                                >
                                    <span className="flex items-center whitespace-nowrap bg-[#F2F2F2] px-4 py-2 text-sm font-normal text-dark h-[50px]">
                                        https://metmall.com/stores
                                    </span>

                                    <input className="flex-1 border-0 bg-transparent text-base text-dark placeholder:text-[#B3B3B3] focus:ring-0" />
                                </div>
                            </div>
                            <VendorTextField
                                id="shop_phone"
                                label={t("auth.register.shopPhone", "Shop Phone")}
                                type="tel"
                                value={data.shop_phone}
                                onChange={(e) => setData("shop_phone", e.target.value)}
                                placeholder={t("auth.register.shopPhonePlaceholder", "Shop Phone")}
                                required
                                error={errors.shop_phone}
                            />
                        </>
                    )} */}

                    <label className="flex items-center gap-3 text-sm text-dark mt-1">
                        <input
                            type="checkbox"
                            checked={agreePolicy}
                            onChange={(e) => setAgreePolicy(e.target.checked)}
                            className="h-5 w-5 rounded border-[#E6E6E6] text-[#D71E28] focus:ring-[#D71E28]"
                        />
                        <span className="text-sm text-[#666666]">
                            {t("auth.register.agreePolicy", "I agree to the")}{" "}
                            <AuthTextLink href="#" className="font-normal text-[#820014]">
                                {t("auth.register.termsPrivacy", "Terms and Privacy Policy")}
                            </AuthTextLink>
                            .
                        </span>
                    </label>

                    <button
                        type="submit"
                        className="w-full h-[49px] mt-1 rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={processing || !agreePolicy}
                    >
                        {processing
                            ? t("auth.register.submitting", "Creating account...")
                            : t("auth.register.submit", "Register")}
                    </button>
                </form>

                <p className="mt-10 text-center text-sm text-[#666666] font-normal">
                    {t("auth.register.alreadyHaveAccount", "Already have account?")}{" "}
                    <AuthTextLink href={route("login")} className="font-semibold text-[#820014]">
                        {t("auth.register.loginCta", "Login")}
                    </AuthTextLink>
                </p>

                <div className="mt-8 space-y-5">
                    <div className="flex items-center gap-1 text-center text-sm font-medium text-[#808080] max-w-[400px] mx-auto">
                        <div className="h-px flex-1 bg-primary"></div>
                        <span className="bg-white px-3 text-[#666666] font-normal">
                            {t("auth.orContinueWith", "Or continue with")}
                        </span>
                        <div className="h-px flex-1 bg-primary"></div>
                    </div>
                    <div className="flex flex-row flex-wrap justify-center gap-2 sm:gap-3">
                        <SocialButton
                            provider="facebook"
                            label={t("auth.providers.facebook", "Facebook")}
                        />
                        <SocialButton
                            provider="google"
                            label={t("auth.providers.google", "Google")}
                        />
                    </div>
                </div>

                <p className="max-w-[392px] mt-6 text-center text-sm text-[#666666] mx-auto">
                    {t("auth.continueAgreement", "By continuing, you agree to our")}{" "}
                    <AuthTextLink
                        href="#"
                        className="font-medium text-black"
                        underlineClassName="bg-black"
                    >
                        {t("auth.conditions", "Conditions of Use")}
                    </AuthTextLink>{" "}
                    {t("common.and", "and")}{" "}
                    <AuthTextLink
                        href="#"
                        className="font-medium text-black"
                        underlineClassName="bg-black"
                    >
                        {t("auth.privacy", "Privacy Notice")}
                    </AuthTextLink>
                    .
                </p>
            </AuthLayout>
        </>
    );
}
