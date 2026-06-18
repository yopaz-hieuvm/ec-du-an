import { useMemo } from "react";
import { useI18n } from "@/Contexts/I18nContext";
import FormInputField from "../FormInputField";
import FormSelectField from "../FormSelectField";
import PhoneNumberInput from "../PhoneNumberInput";
import ProvinceSelect from "./ProvinceSelect";
import { resolveCheckoutCountries } from "./checkoutCountries";
import Checkbox from "../Checkbox";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
const SHIPPING_FAKE_CODE = 'fake';

export default function NewAddressForm({
    value = {},
    onChange,
    provinces = [],
    provincesLoading = false,
    provinceError,
    countries = [],
    districts = [],
    districtsLoading = false,
    communes = [],
    postOffices = [],
    postOfficesLoading = false,
    communesLoading = false,
    errors = {},
    showRegisterPrompt = false,
    selectedShipping
}) {
    const { t, language } = useI18n();
    const isKhmer = language === "km-KH";
    const resolvedCountries = useMemo(() => resolveCheckoutCountries(t), [t]);
    const availableCountries = countries.length > 0 ? countries : resolvedCountries;

    const phoneCountries = useMemo(
        () =>
            availableCountries.map((country) => ({
                code: country.dialCode,
                label: country.label,
                flag: country.flag,
                countryCode: country.countryCode,
            })),
        [availableCountries]
    );

    const countryOptions = useMemo(
        () =>
            availableCountries.map((country) => ({
                value: country.countryCode,
                label: country.label,
            })),
        [availableCountries]
    );

    const districtOptions = useMemo(
        () =>
            districts.map((district) => ({
                value: district.code,
                label: district.name + " - " + district.code,

            })),
        [districts, isKhmer]
    );

    const communeOptions = useMemo(
        () =>
            communes.map((commune) => ({
                value: commune.code,
                label: commune.name + " - " + commune.code,
            })),
        [communes, isKhmer]
    );

    const postOfficeOptions = useMemo(
        () =>
            postOffices.map((postOffice) => ({
                value: postOffice.code,
                label: postOffice.name,
            })),
        [postOffices, isKhmer]
    );
    const handleChange = (field, fieldValue) => {
        onChange?.({
            ...value,
            [field]: fieldValue,
        });
    };

    const handleRegisterToggle = (checked) => {
        if (!checked) {
            onChange?.({
                ...value,
                register_account: false,
                register_password: "",
                register_password_confirmation: "",
            });
            return;
        }

        handleChange("register_account", checked);
    };

    const handleCountryChange = (selectedCountryCode) => {
        const selected = availableCountries.find(
            (country) => country.countryCode === selectedCountryCode
        );

        onChange?.({
            ...value,
            country_code: selected?.countryCode ?? selectedCountryCode,
            phone_country_code: selected?.dialCode ?? value.phone_country_code,
            province_code: "",
            province_id: null,
            province: "",
            district: "",
            district_code: "",
            district_id: null,
            precinct: "",
            precinct_code: "",
            precinct_id: null,
        });
    };

    const handleProvinceInput = (selectedValue) => {
        const selectedProvince = provinces.find(
            (province) => province.code === selectedValue
        );

        onChange?.({
            ...value,
            province_code: selectedProvince?.code,
            province: selectedProvince?.name ?? null,
            province_id: selectedProvince?.id ?? null,
            district: "",
            district_code: "",
            district_id: null,
            precinct: "",
            precinct_code: "",
            precinct_id: null,
            post_office: null,
        });
    };

    const handleDistrictChange = (selectedCode) => {
        const district = districts.find((entry) => entry.code === selectedCode);

        onChange?.({
            ...value,
            district_code: selectedCode,
            district: district?.name ?? "",
            district_id: district?.id ?? null,
            precinct: "",
            precinct_code: "",
            precinct_id: null,
        });
    };

    const handleCommuneChange = (selectedCode) => {
        const commune = communes.find((entry) => entry.code === selectedCode);

        onChange?.({
            ...value,
            precinct_code: selectedCode,
            precinct: commune?.name ?? "",
            precinct_id: commune?.id ?? null,
        });
    };

    const handlePostOfficeChange = (selectedCode) => {

        onChange?.({
            ...value,
            post_office: selectedCode
        });
    };

    const selectedCountryCode = value.country_code ?? availableCountries?.[0]?.countryCode ?? "KH";
    const defaultDialCode = value.phone_country_code ?? phoneCountries?.[0]?.code ?? "+855";
    const provincePlaceholder = t("checkout.forms.placeholders.city", "Province/ City");
    const districtPlaceholder = t("checkout.forms.placeholders.district", "District");
    const precinctPlaceholder = t("checkout.forms.placeholders.precinct", "Precinct");
    const postOfficePlaceholder = t("checkout.forms.placeholders.post.office", "Post Office");
    const streetPlaceholder = t(
        "checkout.forms.placeholders.street",
        "Street block, Street name, Home No."
    );
    const addressPlaceholder = t("checkout.forms.placeholders.address", "Address");

    return (
        <form className="space-y-5">
            <FormInputField
                label={t("checkout.forms.labels.fullName", "Full name")}
                name="name"
                placeholder={t("checkout.forms.placeholders.fullName", "Full name")}
                value={value.name ?? ""}
                onChange={(val) => handleChange("name", val)}
                required
                error={errors.name}
            />

            <FormInputField
                label={t("checkout.forms.labels.email", "Email")}
                name="email"
                type="email"
                placeholder={t("checkout.forms.placeholders.email", "Email address")}
                value={value.email ?? ""}
                onChange={(val) => handleChange("email", val)}
                required
                error={errors.email}
            />

            <PhoneNumberInput
                id="phone"
                label={t("checkout.forms.labels.phone", "Phone")}
                countryCode={defaultDialCode}
                countries={phoneCountries}
                value={value.phone ?? ""}
                onCountryChange={(dialCode) => handleChange("phone_country_code", dialCode)}
                onChange={(val) => handleChange("phone", val)}
                required
                error={errors.phone}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormSelectField
                    label={t("checkout.forms.labels.country", "Country")}
                    placeholder={t("checkout.forms.placeholders.country", "Country")}
                    options={countryOptions}
                    value={selectedCountryCode}
                    onChange={handleCountryChange}
                    required
                    error={errors.country_code}
                />
                <ProvinceSelect
                    provinces={provinces}
                    label={t("checkout.forms.labels.city", "Province/ City")}
                    placeholder={provincePlaceholder}
                    value={value.province_code ?? ""}
                    onChange={handleProvinceInput}
                    loading={provincesLoading}
                    helperText={provinceError}
                    required
                    error={errors.code}
                />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormSelectField
                    label={t("checkout.forms.labels.district", "District")}
                    placeholder={districtPlaceholder}
                    options={districtOptions}
                    value={value.district_code ?? ""}
                    onChange={handleDistrictChange}
                    loading={districtsLoading}
                    disabled={!value.province_code}
                    required
                    error={errors.code}
                />
                <FormSelectField
                    label={t("checkout.forms.labels.precinct", "Precinct")}
                    placeholder={precinctPlaceholder}
                    options={communeOptions}
                    value={value.precinct ?? ""}
                    onChange={handleCommuneChange}
                    loading={communesLoading}
                    disabled={!value.district_code}
                    required
                    error={errors.precinct_code}
                />
            </div>

            {selectedShipping != SHIPPING_FAKE_CODE && <FormSelectField

                label={t("checkout.forms.labels.post.office", "Post office")}
                placeholder={postOfficePlaceholder}
                options={postOfficeOptions}
                value={value.post_office ?? ""}
                onChange={handlePostOfficeChange}
                loading={postOfficesLoading}
                disabled={!value.district_code}
                required
                error={errors.post_office}
            />}

            {/* <FormInputField
                label={t("checkout.forms.labels.street", streetPlaceholder)}
                type="text"
                placeholder={streetPlaceholder}
                value={value.street ?? ""}
                onChange={(val) => handleChange("street", val)}
                required
                error={errors.street}
            /> */}

            <FormInputField
                label={t("checkout.forms.labels.street", streetPlaceholder)}
                type="text"
                placeholder={addressPlaceholder}
                value={value.address_line ?? ""}
                onChange={(val) => handleChange("address_line", val)}
                required
                error={errors.address_line}
            />

            {showRegisterPrompt ? (
                <div className="space-y-4">
                    <Checkbox
                        label={t(
                            "checkout.forms.registerWithDetails",
                            "Register an account with above information?"
                        )}
                        name="register_account"
                        checked={Boolean(value.register_account)}
                        onChange={handleRegisterToggle}
                        checkboxClassName="h-5 w-5"
                    />

                    {value.register_account ? (
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 text-[#1A1A1A]">
                            <AuthInputField
                                id="checkout-register-password"
                                label={t("auth.password", "Password")}
                                type="password"
                                value={value.register_password ?? ""}
                                onChange={(e) => handleChange("register_password", e.target.value)}
                                placeholder={t("auth.passwordPlaceholder", "Password")}
                                autoComplete="new-password"
                                required
                                error={errors.register_password}
                                icon="lock"
                                labelClassName="text-[#999999] lg:text-[#1A1A1A] text-sm lg:text-sm"
                                inputWrapperClassName="focus-within:ring-0 border border-[#CCCCCC]"
                                inputClassName="text-sm placeholder:text-[#CCCCCC]"
                                errorClassName="text-xs lg:text-sm text-[#FF4D4F]"
                            />
                            <AuthInputField
                                id="checkout-register-password-confirmation"
                                label={t("auth.confirmPasswordLabel", "Confirm password")}
                                type="password"
                                value={value.register_password_confirmation ?? ""}
                                onChange={(e) =>
                                    handleChange("register_password_confirmation", e.target.value)
                                }
                                placeholder={t(
                                    "auth.confirmPasswordPlaceholder",
                                    "Confirm password"
                                )}
                                autoComplete="new-password"
                                required
                                error={errors.register_password_confirmation}
                                icon="lock"
                                labelClassName="text-[#999999] lg:text-[#1A1A1A] text-sm lg:text-sm"
                                inputWrapperClassName="focus-within:ring-0 border border-[#CCCCCC]"
                                inputClassName="text-sm placeholder:text-[#CCCCCC]"
                                errorClassName="text-xs lg:text-sm text-[#FF4D4F]"
                            />
                        </div>
                    ) : null}
                </div>
            ) : null}
        </form>
    );
}
