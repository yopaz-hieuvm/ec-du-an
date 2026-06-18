import AuthLayout from "@/Layouts/AuthLayout";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
import backgroundAccount from "@/assets/images/background-account.jpg";
import { Head, useForm } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";

export default function ResetPassword({ token, email }) {
    const { t } = useI18n();
    const { data, setData, post, processing, errors, reset } = useForm({
        token,
        email,
        password: "",
        password_confirmation: "",
    });

    const submit = (event) => {
        event.preventDefault();

        post(route("password.store"), {
            onFinish: () => reset("password", "password_confirmation"),
        });
    };

    return (
        <>
            <Head title={t("auth.resetPassword.headTitle", "Reset Password")} />
            <AuthLayout
                title={t("auth.resetPassword.title", "Reset Password")}
                subtitle={t(
                    "auth.resetPassword.subtitle",
                    "Enter your new password below to secure your Metmall account."
                )}
                backgroundImage={backgroundAccount}
                breadcrumbs={[
                    { label: t("common.home", "Home"), href: "/" },
                    { label: t("auth.logIn", "Log In") },
                ]}
            >
                <form onSubmit={submit} className="space-y-6">
                    <input type="hidden" name="token" value={data.token} />
                    <input type="hidden" name="email" value={data.email} />

                    <AuthInputField
                        id="password"
                        label={t("auth.password", "Password")}
                        type="password"
                        required
                        value={data.password}
                        onChange={(event) => setData("password", event.target.value)}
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
                        onChange={(event) => setData("password_confirmation", event.target.value)}
                        placeholder={t("auth.confirmPasswordPlaceholder", "Re-enter new password")}
                        autoComplete="new-password"
                        error={errors.password_confirmation}
                        icon="lock"
                    />

                    {errors.email && <p className="text-sm text-[#DC2626]">{errors.email}</p>}

                    <button
                        type="submit"
                        className="w-full rounded-full bg-[#D71E28] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#b5151f] disabled:cursor-not-allowed disabled:opacity-70"
                        disabled={processing}
                    >
                        {processing
                            ? t("auth.resetPassword.submitting", "Updating...")
                            : t("auth.resetPassword.submit", "Reset Password")}
                    </button>
                </form>
            </AuthLayout>
        </>
    );
}
