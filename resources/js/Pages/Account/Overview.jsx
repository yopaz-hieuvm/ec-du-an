import { Head, usePage, router } from "@inertiajs/react";
import axios from "axios";
import { useState } from "react";
import AccountLayout from "@/Layouts/AccountLayout";
import QuickActionCard from "@/Components/Account/QuickActionCard";
import AvatarUploader from "@/Components/Account/AvatarUploader";
import orderIcon from "@/assets/icons/order.svg";
import addressIcon from "@/assets/icons/address.svg";
import settingsIcon from "@/assets/icons/settings.svg";
import { useI18n } from "@/Contexts/I18nContext";

const OrdersIcon = () => (
    <img src={orderIcon} alt="Orders Icon" className="h-6 w-6 filter invert brightness-0" />
);

const AddressIcon = () => (
    <img src={addressIcon} alt="Addresses Icon" className="h-6 w-6 filter invert brightness-0" />
);

const SettingsIcon = () => (
    <img src={settingsIcon} alt="Settings Icon" className="h-6 w-6 filter invert brightness-0" />
);

export default function Overview() {
    const { t } = useI18n();
    const { auth } = usePage().props;
    const user = auth?.user ?? {};
    const [avatarSrc, setAvatarSrc] = useState(user.profile_photo_url);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    const uploadAvatar = async (file) => {
        const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        const maxBytes = 5 * 1024 * 1024;

        if (!allowedMimes.includes(file.type)) {
            throw new Error(
                t("account.overview.errors.invalidAvatarType", "Only JPEG/PNG/WebP are allowed.")
            );
        }

        if (file.size > maxBytes) {
            throw new Error(
                t("account.overview.errors.avatarTooLarge", "Avatar image must be <= 5MB.")
            );
        }

        const presignResponse = await axios.post("/api/uploads/presign", {
            context: "avatar",
            name: file.name,
            mime: file.type,
            size: file.size,
        });

        const { upload_url, path } = presignResponse.data;

        const putResponse = await fetch(upload_url, {
            method: "PUT",
            headers: {
                "Content-Type": file.type,
            },
            body: file,
        });

        if (!putResponse.ok) {
            throw new Error(t("account.overview.errors.uploadFailed", "Upload failed."));
        }

        const confirmResponse = await axios.post("/api/uploads/confirm", {
            context: "avatar",
            path,
        });

        return confirmResponse.data;
    };

    const headTitle = t("account.titles.overview", "Account Overview");
    const welcomeBackTitle = t("account.welcomeBack", "Welcome back");
    const dashboardDescription = t(
        "account.dashboardDescription",
        "Manage your account, view orders, and update your preferences from your personal dashboard."
    );

    const quickActions = {
        orders: {
            title: t("account.quickActions.orders.title", "View Orders"),
            description: t(
                "account.quickActions.orders.description",
                "Track your recent orders and order history"
            ),
            actionLabel: t("account.quickActions.orders.action", "View Orders"),
        },
        addresses: {
            title: t("account.quickActions.addresses.title", "Manage Addresses"),
            description: t(
                "account.quickActions.addresses.description",
                "Update your shipping and billing addresses"
            ),
            actionLabel: t("account.quickActions.addresses.action", "Manage Addresses"),
        },
        settings: {
            title: t("account.quickActions.settings.title", "Account Settings"),
            description: t(
                "account.quickActions.settings.description",
                "Edit your profile and account details"
            ),
            actionLabel: t("account.quickActions.settings.action", "Edit Account"),
        },
    };

    return (
        <>
            <Head title={headTitle} />

            <AccountLayout title={headTitle} active="account.overview">
                <section>
                    <div className="flex items-center gap-5 rounded-2xl border border-gray-100 p-8 shadow-[0px_2px_8px_0px_#0000001A]">
                        <AvatarUploader
                            src={avatarSrc}
                            size={124}
                            onChange={async (file) => {
                                const previewUrl = URL.createObjectURL(file);
                                setAvatarSrc(previewUrl);
                                setIsUploadingAvatar(true);

                                try {
                                    const result = await uploadAvatar(file);
                                    const newUrl =
                                        result?.user?.profile_photo_url ||
                                        result?.url ||
                                        previewUrl;
                                    setAvatarSrc(newUrl);
                                    router.reload({ only: ["auth"], preserveScroll: true });

                                    if (newUrl !== previewUrl) {
                                        URL.revokeObjectURL(previewUrl);
                                    }
                                } catch (error) {
                                    console.error(error);
                                    setAvatarSrc(user.profile_photo_url);
                                    alert(
                                        error?.message ||
                                            t(
                                                "account.overview.errors.unableUploadAvatar",
                                                "Unable to upload avatar."
                                            )
                                    );
                                    URL.revokeObjectURL(previewUrl);
                                } finally {
                                    setIsUploadingAvatar(false);
                                }
                            }}
                        />
                        <div className="flex flex-col gap-2 items-center">
                            <h2 className="text-2xl font-semibold text-gray-900">
                                {welcomeBackTitle}, {user.name}!
                            </h2>
                            {isUploadingAvatar ? (
                                <p className="text-sm font-medium text-gray-500">
                                    {t("account.overview.uploadingAvatar", "Uploading avatar...")}
                                </p>
                            ) : null}
                            <p className="text-sm font-normal text-gray-900">
                                {dashboardDescription}
                            </p>
                        </div>
                    </div>

                    <div className="mt-8 grid gap-6 md:grid-cols-3">
                        <QuickActionCard
                            title={quickActions.orders.title}
                            description={quickActions.orders.description}
                            actionLabel={quickActions.orders.actionLabel}
                            href={route("account.orders")}
                            icon={<OrdersIcon />}
                            bgClass="bg-[#E6FFFB]"
                            buttonClass="bg-[#006D75] text-white"
                            iconClass="bg-[#006D75]"
                        />

                        <QuickActionCard
                            title={quickActions.addresses.title}
                            description={quickActions.addresses.description}
                            actionLabel={quickActions.addresses.actionLabel}
                            href={route("account.addresses")}
                            icon={<AddressIcon />}
                            bgClass="bg-[#F0F5FF]"
                            buttonClass="bg-[#1D39C4] text-white"
                            iconClass="bg-[#1D39C4]"
                        />

                        <QuickActionCard
                            title={quickActions.settings.title}
                            description={quickActions.settings.description}
                            actionLabel={quickActions.settings.actionLabel}
                            href={route("account.settings")}
                            icon={<SettingsIcon />}
                            bgClass="bg-[#FFF7E6]"
                            buttonClass="bg-[#FA8C16] text-white"
                            iconClass="bg-[#FA8C16]"
                        />
                    </div>
                </section>
            </AccountLayout>
        </>
    );
}
