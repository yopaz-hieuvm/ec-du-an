import { useState } from "react";
import { Head, useForm } from "@inertiajs/react";
import AuthLayout from "@/Layouts/AuthLayout";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
import AuthTextLink from "@/Pages/Auth/components/AuthTextLink";
import GoogleSVG from "@/assets/icons/google-social.svg";
import FacebookSVG from "@/assets/icons/facebook-social.svg";
import TwitterSVG from "@/assets/icons/twitter-social.svg";
import AppleSVG from "@/assets/icons/apple-social.svg";
import backgroundAccount from "@/assets/images/background-account.jpg";
import { useI18n } from "@/Contexts/I18nContext";
import { refreshCsrfToken } from "@/bootstrap";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SocialIcon = ({ provider }) => {
    if (provider === "google") {
        return (
            <img
                src={GoogleSVG}
                alt=""
                className="h-10 w-10 sm:h-[44px] sm:w-[44px]"
                aria-hidden="true"
            />
        );
    }

    if (provider === "facebook") {
        return (
            <img
                src={FacebookSVG}
                alt=""
                className="h-10 w-10 sm:h-[44px] sm:w-[44px]"
                aria-hidden="true"
            />
        );
    }

    if (provider === "twitter") {
        return (
            <img
                src={TwitterSVG}
                alt=""
                className="h-10 w-10 sm:h-[44px] sm:w-[44px]"
                aria-hidden="true"
            />
        );
    }

    if (provider === "apple") {
        return (
            <img
                src={AppleSVG}
                alt=""
                className="h-10 w-10 sm:h-[44px] sm:w-[44px]"
                aria-hidden="true"
            />
        );
    }

    return (
        <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-[44px] sm:w-[44px]" aria-hidden>
            <path
                d="M19 2.3l-5.5 6.9 3.4 4.3-3.4 4-3-4-5.5 7.1 5.5-6.9-3.4-4.3 3.4-4 3 4z"
                fill="#0F1419"
            />
        </svg>
    );
};

const SocialButton = ({ provider, label }) => {
    const { t } = useI18n();
    const ariaLabel = t("auth.continueWithProvider", {
        fallback: `Continue with ${label}`,
        values: { provider: label },
    });

    return (
        <button
            type="button"
            className={`flex h-10 w-10 items-center justify-center rounded-full bg-white
                transition hover:scale-105
                focus:outline-none focus:ring-2 focus:ring-offset-2 sm:h-11 sm:w-11`}
            aria-label={ariaLabel}
        >
            <SocialIcon provider={provider} />
            <span className="sr-only">{label}</span>
        </button>
    );
};

export default function Login({ status, canResetPassword }) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors, reset } = useForm({
        email: "",
        password: "",
        remember: false,
    });
    const [emailClientError, setEmailClientError] = useState("");
    const accountExistsMessage = t(
        "auth.emailAccountExists",
        "Account already exists. Please try another one."
    );
    const invalidCredentialsMessage = t(
        "auth.login.invalidCredentials",
        "Invalid email or password. Please try again."
    );
    const hasInvalidCredentialsError = Boolean(errors?.form);
    const emailError = emailClientError || errors.email;

    const submit = (e) => {
        e.preventDefault();

        const invalidEmailFormat = Boolean(data.email) && !EMAIL_PATTERN.test(data.email);
        if (invalidEmailFormat) {
            setEmailClientError(accountExistsMessage);
            return;
        }

        post(route("login"), {
            onSuccess: () => {
                void refreshCsrfToken();
            },
            onFinish: () => reset("password"),
        });
    };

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
            <Head title={t("auth.login.headTitle", "Log in")} />
            <AuthLayout
                title={t("auth.login.title", "Login to your account")}
                backgroundImage={backgroundAccount}
                breadcrumbs={[
                    { label: t("common.home", "Home"), href: "/" },
                    { label: t("auth.login.breadcrumb", "Login") },
                ]}
            >
                {status && (
                    <div className="mb-6 rounded-[8px] border border-green-100 bg-green-50 px-4 py-3 text-xs font-medium text-green-700 lg:text-sm">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4 lg:space-y-5">
                    <AuthInputField
                        id="email"
                        label={t("auth.email", "Email")}
                        type="text"
                        value={data.email}
                        onChange={(e) => handleEmailChange(e.target.value)}
                        placeholder={t("auth.emailPlaceholder", "Email address")}
                        autoComplete="username"
                        inputMode="email"
                        error={emailError}
                        icon="mail"
                    />

                    <AuthInputField
                        id="password"
                        label={t("auth.password", "Password")}
                        type="password"
                        value={data.password}
                        onChange={(e) => setData("password", e.target.value)}
                        placeholder={t("auth.passwordPlaceholder", "Password")}
                        autoComplete="current-password"
                        error={errors.password}
                        icon="lock"
                    />

                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <label className="flex items-center gap-2 text-xs font-normal text-[#666666] lg:text-sm">
                            <input
                                type="checkbox"
                                name="remember"
                                checked={data.remember}
                                onChange={(e) => setData("remember", e.target.checked)}
                                className="h-5 w-5 rounded border-[#E6E6E6] text-[#D71E28] focus:ring-[#D71E28]"
                            />
                            {t("auth.login.rememberLabel", "Remember me")}
                        </label>
                        {canResetPassword && (
                            <AuthTextLink
                                href={route("password.request")}
                                className="text-xs font-normal text-[#820014] lg:text-sm"
                            >
                                {t("auth.login.forgetPrompt", "Forget Password?")}
                            </AuthTextLink>
                        )}
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-full bg-[#DB1A21] px-6 py-3 text-sm leading-5 font-semibold text-white transition hover:bg-[#b5151f] disabled:cursor-not-allowed disabled:opacity-70 lg:text-base lg:leading-[21px]"
                        disabled={processing}
                    >
                        {processing
                            ? t("auth.login.submitting", "Signing in...")
                            : t("auth.login.submit", "Login")}
                    </button>
                    {hasInvalidCredentialsError && (
                        <p className="text-sm text-center text-[#DC2626]">
                            {invalidCredentialsMessage}
                        </p>
                    )}
                </form>

                <p className="mt-5 text-center text-xs text-[#666666] font-normal lg:text-sm">
                    {t("auth.login.noAccount", "Don’t have account?")}{" "}
                    <AuthTextLink href={route("register")} className="font-medium text-[#820014]">
                        {t("auth.login.registerNow", "Register now")}
                    </AuthTextLink>
                </p>

                <div className="mx-auto mt-5 border-b border-[#E6E6E6] max-w-[400px]"></div>

                <div className="mt-8 space-y-5">
                    <div className="flex items-center gap-1 text-center text-xs font-medium text-[#808080] max-w-[400px] mx-auto lg:text-sm">
                        <div className="h-px flex-1 bg-[#DB1A21]"></div>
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

                <p className="max-w-[392px] mt-6 text-center text-xs text-[#666666] mx-auto lg:text-sm">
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
