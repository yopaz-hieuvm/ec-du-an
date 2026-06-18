import { useRef, useState } from "react";
import axios from "axios";
import { Head, useForm, usePage, router } from "@inertiajs/react";
import AccountLayout from "@/Layouts/AccountLayout";
import userFallback from "@/assets/icons/user-default.svg";
import AvatarUploader from "@/Components/Account/AvatarUploader";
import SettingSection from "@/Components/Settings/SettingSection";
import { Radio } from "@/Components/Radio";
import InputField from "@/Components/Settings/InputField";
import DateInputField from "@/Components/Settings/DateInputField";
import PhoneInputField from "@/Components/Settings/PhoneInputField";
import flagCambodia from "@/assets/icons/flag-cambodia.svg";
import PasswordInputField from "@/Components/Settings/PasswordInputField";
import changePasswordIcon from "@/assets/icons/change-password.svg";
import warningIcon from "@/assets/icons/warning.svg";
import deleteAccountIcon from "@/assets/icons/delete-account.svg";
import userIcon from "@/assets/icons/icon-user.svg";
import dateOfBirthIcon from "@/assets/icons/date-of-birth.svg";
import emailIcon from "@/assets/icons/icon-mail.svg";
import phoneIcon from "@/assets/icons/phone.svg";
import sexIcon from "@/assets/icons/icon-sex.svg";
import exchangeIcon from "@/assets/icons/exchange.svg";
import backArrowIcon from "@/assets/icons/arrow-left.svg";
import { showToast } from "@/utils/toast";
import { useI18n } from "@/Contexts/I18nContext";

const COUNTRIES = [
    {
        code: "+855",
        iso: "KH",
        name: "Cambodia",
        flag: flagCambodia,
    },
];

export default function Settings() {
    const { t } = useI18n();

    const accountSettingsLabel = t("settings.accountSettings", "Account Settings");
    const changePasswordLabel = t("settings.changePassword", "Change Password");
    const currentPasswordLabel = t("settings.currentPassword", "Current password");
    const passwordLabel = t("settings.password", "Password");
    const confirmPasswordLabel = t("settings.confirmPassword", "Confirm password");
    const fullNameLabel = t("settings.fullName", "Full name");
    const dateOfBirthLabel = t("settings.dateOfBirth", "Date of birth");
    const emailAddressLabel = t("settings.emailAddress", "Email address");
    const phoneNumberLabel = t("settings.phoneNumber", "Phone number");
    const sexLabel = t("settings.sex", "Sex");
    const maleLabel = t("settings.male", "Male");
    const femaleLabel = t("settings.female", "Female");
    const otherLabel = t("settings.other", "Other");
    const updateLabel = t("settings.update", "Update");
    const deleteAccountLabel = t("settings.deleteAccount", "Delete Account");
    const deleteAccountDescription = t(
        "settings.deleteAccountDescription",
        "Permanently delete your account and all associated data."
    );
    const warningLabel = t("settings.warning", "Warning");
    const deleteWarningMessage = t(
        "settings.deleteWarning",
        "This action will permanently delete your account and all associated data and is irreversible. Please be sure before proceeding."
    );
    const deleteYourAccountLabel = t("settings.deleteYourAccount", "Delete your account");

    const { auth } = usePage().props;
    const user = auth?.user ?? {};
    const defaultCountry =
        COUNTRIES.find(
            (country) =>
                country.code === user?.phone_country_code ||
                country.iso === user?.phone_country_code
        ) ?? COUNTRIES[0];
    const [avatarSrc, setAvatarSrc] = useState(user?.profile_photo_url || userFallback);
    const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

    const {
        data: profileData,
        setData: setProfileData,
        patch: patchProfile,
        processing: isUpdatingProfile,
        errors: profileErrors,
    } = useForm({
        name: user.name ?? "",
        email: user.email ?? "",
        phone: user.phone ?? "",
        phone_country_code: user.phone_country_code ?? defaultCountry?.code ?? "",
        date_of_birth: user.date_of_birth ?? "",
        gender: user.gender ?? "",
    });

    const phoneFieldRequiredKey = "The phone field is required.";
    const phoneErrorMessage =
        profileErrors.phone === phoneFieldRequiredKey
            ? t("settings.phoneRequired", "The phone field is required.")
            : profileErrors.phone;

    const uploadAvatar = async (file) => {
        const allowedMimes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
        const maxBytes = 5 * 1024 * 1024;

        if (!allowedMimes.includes(file.type)) {
            throw new Error("Only JPEG/PNG/WebP are allowed.");
        }

        if (file.size > maxBytes) {
            throw new Error("Avatar image must be <= 5MB.");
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
            throw new Error("Upload failed.");
        }

        const confirmResponse = await axios.post("/api/uploads/confirm", {
            context: "avatar",
            path,
        });

        const newUrl = confirmResponse.data?.user?.profile_photo_url || confirmResponse.data?.url;

        if (!newUrl) {
            throw new Error("Unable to resolve avatar URL.");
        }

        return newUrl;
    };

    const handleAvatarChange = async (file) => {
        if (!file || isUploadingAvatar) {
            return;
        }

        const previousUrl = avatarSrc;
        const previewUrl = URL.createObjectURL(file);

        setAvatarSrc(previewUrl);
        setIsUploadingAvatar(true);

        try {
            const newUrl = await uploadAvatar(file);
            setAvatarSrc(newUrl);
            showToast(t("settings.avatarUpdated", "Avatar updated successfully."), {
                type: "success",
            });
            router.reload({ only: ["auth"], preserveScroll: true, preserveState: true });

            if (newUrl !== previewUrl) {
                URL.revokeObjectURL(previewUrl);
            }
        } catch (error) {
            setAvatarSrc(previousUrl);
            URL.revokeObjectURL(previewUrl);
            showToast(
                error?.message || t("settings.unableUploadAvatar", "Unable to upload avatar."),
                {
                    type: "error",
                }
            );
        } finally {
            setIsUploadingAvatar(false);
        }
    };

    const handleProfileSubmit = (event) => {
        event.preventDefault();

        patchProfile(route("account.settings.update"), {
            preserveScroll: true,
            onSuccess: () => {
                showToast(t("settings.profileUpdated", "Profile updated successfully."), {
                    type: "success",
                });
            },
        });
    };

    const currentPasswordRef = useRef(null);
    const passwordRef = useRef(null);
    const passwordConfirmationRef = useRef(null);

    const {
        data: passwordData,
        setData: setPasswordData,
        put: putPassword,
        processing: isUpdatingPassword,
        errors: passwordErrors,
        reset: resetPasswordForm,
    } = useForm({
        current_password: "",
        password: "",
        password_confirmation: "",
    });

    const handlePasswordSubmit = (event) => {
        event.preventDefault();

        putPassword(route("password.update"), {
            preserveScroll: true,
            onSuccess: () => {
                resetPasswordForm();
                showToast(t("settings.passwordUpdated", "Password updated successfully."), {
                    type: "success",
                });
            },
            onError: (errors) => {
                if (errors.password) {
                    resetPasswordForm("password", "password_confirmation");
                    passwordRef.current?.focus();
                }

                if (errors.password_confirmation) {
                    resetPasswordForm("password_confirmation");
                    passwordConfirmationRef.current?.focus();
                }

                if (errors.current_password) {
                    resetPasswordForm("current_password");
                    currentPasswordRef.current?.focus();
                }
            },
        });
    };

    return (
        <>
            <Head title={accountSettingsLabel} />
            <AccountLayout
                title={accountSettingsLabel}
                active="account.settings"
                showMobileMenu={false}
                showMobileFooter={false}
            >
                <div className="lg:hidden">
                    <div className="relative mb-5 flex items-center justify-center">
                        <a
                            href={route("account.overview")}
                            className="absolute left-0 flex h-6 w-6 items-center justify-center"
                        >
                            <img src={backArrowIcon} alt="Back" className="h-6 w-6" />
                        </a>
                        <h1 className="text-base font-medium text-gray-900">
                            {accountSettingsLabel}
                        </h1>
                    </div>
                </div>

                <div className="flex flex-col gap-6 lg:flex-row lg:gap-9">
                    <div className="relative mx-auto lg:mx-0">
                        <AvatarUploader
                            src={avatarSrc || userFallback}
                            size={124}
                            onChange={handleAvatarChange}
                        />
                    </div>
                    <div className="flex-1 space-y-6 pb-6 lg:space-y-8 lg:pb-[30px] lg:pr-[30px]">
                        <SettingSection
                            title={t("settings.profileInformation", "Profile Information")}
                        >
                            <form
                                onSubmit={handleProfileSubmit}
                                className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-[220px_1fr]"
                            >
                                <div className="flex items-start gap-2 text-sm font-normal text-[#999999] lg:items-center lg:text-base">
                                    <img src={userIcon} alt="User" className="w-5 lg:w-6" />
                                    <p>
                                        {fullNameLabel} <span className="text-red-500">*</span>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <InputField
                                        value={profileData.name}
                                        onChange={(e) => setProfileData("name", e.target.value)}
                                        hasError={Boolean(profileErrors.name)}
                                        disabled={isUpdatingProfile}
                                    />
                                    {profileErrors.name && (
                                        <p className="text-xs text-red-600">{profileErrors.name}</p>
                                    )}
                                </div>

                                <div className="flex items-start gap-2 text-sm font-normal text-[#999999] lg:items-center lg:text-base">
                                    <img
                                        src={dateOfBirthIcon}
                                        alt="Date of Birth"
                                        className="w-5 lg:w-6"
                                    />
                                    <p>{dateOfBirthLabel}</p>
                                </div>
                                <div className="space-y-1">
                                    <DateInputField
                                        value={profileData.date_of_birth || ""}
                                        onChange={(value) => setProfileData("date_of_birth", value)}
                                        disabled={isUpdatingProfile}
                                        className={
                                            profileErrors.date_of_birth
                                                ? "border-red-500 focus:border-red-500 focus:ring-red-500/60"
                                                : ""
                                        }
                                    />
                                    {profileErrors.date_of_birth && (
                                        <p className="text-xs text-red-600">
                                            {profileErrors.date_of_birth}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-start gap-2 text-sm font-normal text-[#999999] lg:items-center lg:text-base">
                                    <img src={emailIcon} alt="Email" className="w-5 lg:w-6" />
                                    <p>{emailAddressLabel}</p>
                                </div>
                                <div className="space-y-1">
                                    <InputField
                                        value={profileData.email}
                                        disabled
                                        hasError={Boolean(profileErrors.email)}
                                    />
                                    {profileErrors.email && (
                                        <p className="text-xs text-red-600">
                                            {profileErrors.email}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-start gap-2 text-sm font-normal text-[#999999] lg:items-center lg:text-base">
                                    <img src={phoneIcon} alt="Phone" className="w-5 lg:w-6" />
                                    <p>
                                        {phoneNumberLabel} <span className="text-red-500">*</span>
                                    </p>
                                </div>
                                <div className="space-y-1">
                                    <PhoneInputField
                                        countries={COUNTRIES}
                                        value={profileData.phone}
                                        onChange={(value) => setProfileData("phone", value)}
                                        onCountryChange={(country) =>
                                            setProfileData("phone_country_code", country.code)
                                        }
                                        disabled={isUpdatingProfile}
                                        initialCountryCode={
                                            profileData.phone_country_code || defaultCountry?.code
                                        }
                                        error={
                                            phoneErrorMessage || profileErrors.phone_country_code
                                        }
                                    />
                                </div>

                                <div className="flex items-start gap-2 text-sm font-normal text-[#999999] lg:items-center lg:text-base">
                                    <img src={sexIcon} alt="Sex" className="w-5 lg:w-6" />
                                    <p>{sexLabel}</p>
                                </div>
                                <div className="flex gap-3 sm:gap-6">
                                    <Radio
                                        name="gender"
                                        value="male"
                                        label={maleLabel}
                                        checked={profileData.gender === "male"}
                                        onChange={(value) => setProfileData("gender", value)}
                                    />
                                    <Radio
                                        name="gender"
                                        value="female"
                                        label={femaleLabel}
                                        checked={profileData.gender === "female"}
                                        onChange={(value) => setProfileData("gender", value)}
                                    />
                                    <Radio
                                        name="gender"
                                        value="other"
                                        label={otherLabel}
                                        checked={profileData.gender === "other"}
                                        onChange={(value) => setProfileData("gender", value)}
                                    />
                                </div>

                                {profileErrors.gender && (
                                    <p className="text-xs text-red-600 lg:col-start-2">
                                        {profileErrors.gender}
                                    </p>
                                )}

                                <button
                                    type="submit"
                                    disabled={isUpdatingProfile}
                                    className="w-fit mt-[15px] flex items-center justify-center gap-2 rounded-full bg-[#DB1A21] px-6 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-80"
                                >
                                    <img src={exchangeIcon} alt="Exchange Icon" />
                                    <span className="text-sm font-medium text-white">
                                        {updateLabel}
                                    </span>
                                </button>
                            </form>
                        </SettingSection>

                        <SettingSection title={changePasswordLabel}>
                            <form
                                onSubmit={handlePasswordSubmit}
                                className="grid grid-cols-1 gap-x-6 gap-y-4 lg:grid-cols-[220px_1fr]"
                            >
                                <PasswordInputField
                                    label={currentPasswordLabel}
                                    required
                                    placeholder={currentPasswordLabel}
                                    name="current_password"
                                    autoComplete="current-password"
                                    value={passwordData.current_password}
                                    onChange={(value) => setPasswordData("current_password", value)}
                                    inputRef={currentPasswordRef}
                                    error={passwordErrors.current_password}
                                />

                                <PasswordInputField
                                    label={passwordLabel}
                                    required
                                    placeholder={passwordLabel}
                                    name="password"
                                    autoComplete="new-password"
                                    value={passwordData.password}
                                    onChange={(value) => setPasswordData("password", value)}
                                    inputRef={passwordRef}
                                    error={passwordErrors.password}
                                />

                                <PasswordInputField
                                    label={confirmPasswordLabel}
                                    required
                                    placeholder={confirmPasswordLabel}
                                    name="password_confirmation"
                                    autoComplete="new-password"
                                    value={passwordData.password_confirmation}
                                    onChange={(value) =>
                                        setPasswordData("password_confirmation", value)
                                    }
                                    inputRef={passwordConfirmationRef}
                                    error={passwordErrors.password_confirmation}
                                />

                                <button
                                    type="submit"
                                    disabled={isUpdatingPassword}
                                    className="w-fit mt-[15px] flex items-center justify-center gap-2 rounded-full bg-[#DB1A21] px-6 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-80"
                                >
                                    <img src={changePasswordIcon} alt="Change Password Icon" />
                                    <span className="text-sm font-medium text-white">
                                        {changePasswordLabel}
                                    </span>
                                </button>
                            </form>
                        </SettingSection>
                        <SettingSection
                            title={deleteAccountLabel}
                            description={deleteAccountDescription}
                            titleClassName="text-[#DB1A21]"
                        >
                            <div className="flex items-start gap-4 rounded-xl bg-[#FEFFE6] p-5">
                                <img src={warningIcon} alt="Warning Icon" />
                                <div>
                                    <strong className="text-sm font-semibold text-[#FA8C16]">
                                        {warningLabel}
                                    </strong>
                                    <p className="mt-[10px] text-xs font-normal text-[#999999]">
                                        {deleteWarningMessage}
                                    </p>
                                </div>
                            </div>

                            <button className="mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-[#A8071A] px-5 py-2 text-sm font-semibold text-[#A8071A]">
                                <img
                                    src={deleteAccountIcon}
                                    alt="Delete Account Icon"
                                    className="w-5 h-5"
                                />
                                <span>{deleteYourAccountLabel}</span>
                            </button>
                        </SettingSection>
                    </div>
                </div>
            </AccountLayout>
        </>
    );
}
