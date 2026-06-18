import { Head, usePage } from "@inertiajs/react";
import AccountLayout from "@/Layouts/AccountLayout";
import { useI18n } from "@/Contexts/I18nContext";
import NotificationFeed from "@/Components/Notifications/NotificationFeed";

export default function Notifications() {
    const { props } = usePage();
    const { t } = useI18n();

    const title = t("notificationsPage.title", "Notifications");

    return (
        <>
            <Head title={title} />
            <AccountLayout title={title} active="account.notifications" showMobileMenu={false}>
                <NotificationFeed initialData={props.notifications} />
            </AccountLayout>
        </>
    );
}
