import AuthLayout from "@/Layouts/AuthLayout";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
import backgroundAccount from "@/assets/images/background-account.jpg";
import { Head, useForm } from "@inertiajs/react";
import { useEffect } from "react";
import AuthTextLink from "@/Pages/Auth/components/AuthTextLink";
import { useI18n } from "@/Contexts/I18nContext";

export default function ForgotPassword({ status }) {
    const { t, language } = useI18n();
    const { data, setData, post, processing, errors, clearErrors } = useForm({
        email: "",
        locale: language,
    });
    const isKhmer = language === "km-KH";
    const resolveString = (value) => (Array.isArray(value) ? value[0] : value);
    const resolveStatusMessage = (value) => {
        const raw = resolveString(value);
        if (!raw || typeof raw !== "string" || !isKhmer) {
            return raw;
        }

        const normalized = raw.toLowerCase();
        if (normalized.includes("password reset link")) {
            return t("auth.forgotPassword.status.sent", raw);
        }

        return raw;
    };

    useEffect(() => {
        setData("locale", language);
    }, [language, setData]);

    const handleEmailChange = (event) => {
        if (errors.email) {
            clearErrors("email");
        }
        setData("email", event.target.value);
    };

    const submit = (event) => {
        event.preventDefault();
        clearErrors("email");

        post(route("password.email"));
    };

    return (
        <>
            <Head title={t("auth.forgotPassword.headTitle", "Forget Password")} />
            <AuthLayout
                title={t("auth.forgotPassword.title", "Forget Password")}
                subtitle={t(
                    "auth.forgotPassword.subtitle",
                    "Lost your password? Please enter your phone number or email address. You will receive a link to create a new password via email."
                )}
                backgroundImage={backgroundAccount}
                breadcrumbs={[
                    { label: t("common.home", "Home"), href: "/" },
                    { label: t("auth.logIn", "Log In") },
                ]}
            >
                {status && (
                    <div className="mb-6 rounded-[10px] bg-[#FEFFE6] px-4 py-3 text-sm text-gray-700">
                        {resolveStatusMessage(status)}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-6">
                    <AuthInputField
                        id="email"
                        label={t("auth.email", "Email")}
                        type="text"
                        value={data.email}
                        onChange={handleEmailChange}
                        placeholder={t("auth.emailPlaceholder", "Email address")}
                        autoComplete="username"
                        error={errors.email}
                        icon="mail"
                    />

                    <button
                        type="submit"
                        className="w-full h-[49px] rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={processing}
                    >
                        {processing
                            ? t("auth.forgotPassword.sending", "Sending...")
                            : t("auth.forgotPassword.sendLink", "Send Password Reset Link")}
                    </button>
                </form>

                <div className="mt-8 space-y-3 text-center text-sm text-[#5A5A5A]">
                    <AuthTextLink
                        href={route("login")}
                        className="font-medium text-sm text-[#820014]"
                    >
                        {t("auth.forgotPassword.backToLogin", "Back to login page")}
                    </AuthTextLink>
                </div>
            </AuthLayout>
        </>
    );
}
