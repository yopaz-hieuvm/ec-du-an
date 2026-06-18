import PrimaryButton from "@/Components/PrimaryButton";
import GuestLayout from "@/Layouts/GuestLayout";
import { Head, Link, useForm } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";
import { refreshCsrfToken } from "@/bootstrap";

export default function VerifyEmail({ status }) {
    const { t } = useI18n();
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route("verification.send"));
    };

    return (
        <GuestLayout>
            <Head title={t("auth.verifyEmail.headTitle", "Email Verification")} />

            <div className="mb-4 text-sm text-gray-600">
                {t(
                    "auth.verifyEmail.description",
                    "Thanks for signing up! Before getting started, could you verify your email address by clicking on the link we just emailed to you? If you didn't receive the email, we will gladly send you another."
                )}
            </div>

            {status === "verification-link-sent" && (
                <div className="mb-4 text-sm font-medium text-green-600">
                    {t(
                        "auth.verifyEmail.resent",
                        "A new verification link has been sent to the email address you provided during registration."
                    )}
                </div>
            )}

            <form onSubmit={submit}>
                <div className="mt-4 flex items-center justify-between">
                    <PrimaryButton disabled={processing}>
                        {t("auth.verifyEmail.resend", "Resend Verification Email")}
                    </PrimaryButton>

                    <Link
                        href={route("logout")}
                        method="post"
                        as="button"
                        onSuccess={() => {
                            void refreshCsrfToken();
                        }}
                        className="rounded-md text-sm text-gray-600 underline hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        {t("auth.verifyEmail.logout", "Log Out")}
                    </Link>
                </div>
            </form>
        </GuestLayout>
    );
}
