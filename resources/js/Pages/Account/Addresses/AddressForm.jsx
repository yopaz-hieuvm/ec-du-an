import { useCallback, useEffect, useMemo, useState } from "react";
import FormInputField from "@/Components/FormInputField";
import FormSelectField from "@/Components/FormSelectField";
import PhoneNumberInput from "@/Components/PhoneNumberInput";
import flagCambodia from "@/assets/icons/flag-cambodia.svg";
import { useI18n } from "@/Contexts/I18nContext";
import Checkbox from "@/Components/Checkbox";
import { Radio } from "@/Components/Radio";
import locationService from "@/services/locationService";

export default function AddressForm({
    defaultValues = {},
    onCancel,
    onSubmit,
    submitLabel = "Save",
    showCancel = true,
    form,
    locationOptions = {},
    processing = false,
}) {
    const { t, language } = useI18n();
    const isKhmer = language === "km-KH";
    const resolveProvinceLabel = useCallback(
        (province) =>
            (isKhmer ? province?.province_kh : province?.province_en) ||
            province?.province_en ||
            province?.province_kh ||
            "",
        [isKhmer]
    );
    const resolveDistrictLabel = useCallback(
        (district) =>
            (isKhmer ? district?.district_kh : district?.district_en) ||
            district?.district_en ||
            district?.district_kh ||
            "",
        [isKhmer]
    );
    const resolveCommuneLabel = useCallback(
        (commune) =>
            (isKhmer ? commune?.commune_kh : commune?.commune_en) ||
            commune?.commune_en ||
            commune?.commune_kh ||
            "",
        [isKhmer]
    );
    const phoneCountries = useMemo(
        () => [
            {
                code: "+855",
                label: t("checkout.forms.countries.cambodia", "Cambodia"),
                flag: flagCambodia,
            },
        ],
        [t]
    );

    const data = form?.data ?? {
        name: defaultValues?.name || "",
        email: defaultValues?.email || "",
        phone: defaultValues?.phone_raw || defaultValues?.phone || "",
        phone_country_code: defaultValues?.phone_country_code || "+855",
        country: defaultValues?.country || "KH",
        city: defaultValues?.city || "",
        province_id: defaultValues?.province_id ?? null,
        province_code: defaultValues?.province_code ?? "",
        district: defaultValues?.district || "",
        district_id: defaultValues?.district_id ?? null,
        district_code: defaultValues?.district_code ?? "",
        precinct: defaultValues?.precinct || "",
        commune_id: defaultValues?.commune_id ?? null,
        commune_code: defaultValues?.commune_code ?? "",
        address: defaultValues?.address || "",
        type: defaultValues?.type || "home",
        is_default: Boolean(defaultValues?.is_default),
    };

    const setData = useMemo(() => form?.setData ?? (() => { }), [form?.setData]);
    const errors = useMemo(() => form?.errors ?? {}, [form?.errors]);
    const [shownErrors, setShownErrors] = useState({});

    useEffect(() => {
        if (Object.keys(errors).length > 0) {
            setShownErrors(errors);
        }
    }, [errors]);
    const [provinces, setProvinces] = useState(() => locationOptions.provinces ?? []);
    const [districts, setDistricts] = useState([]);
    const [communes, setCommunes] = useState([]);
    const [loadingProvinces, setLoadingProvinces] = useState(false);
    const [loadingDistricts, setLoadingDistricts] = useState(false);
    const [loadingCommunes, setLoadingCommunes] = useState(false);

    const addressTypeLabel = t("addresses.addressType", "Address Type");
    const homeLabel = t("addresses.home", "Home");
    const officeLabel = t("addresses.office", "Office");
    const setDefaultLabel = t("addresses.setDefault", "Set as default address");
    const cancelLabel = t("addresses.cancel", "Cancel");

    const handleSubmit = (e) => {
        e.preventDefault();

        onSubmit?.(e);
    };

    const streetPlaceholder = t(
        "checkout.forms.placeholders.street",
        "Street block, street name, house No."
    );

    const countryOptions = locationOptions.countries ?? [];
    const fallbackCityOptions = useMemo(
        () => locationOptions.cities ?? [],
        [locationOptions.cities]
    );
    const fallbackDistrictOptions = useMemo(
        () => locationOptions.districts ?? [],
        [locationOptions.districts]
    );
    const fallbackPrecinctOptions = useMemo(
        () => locationOptions.precincts ?? [],
        [locationOptions.precincts]
    );
    const provinceOptions = useMemo(() => {
        if (!provinces.length) {
            return fallbackCityOptions;
        }

        return provinces.map((province) => ({
            value: province.province_code,
            label: resolveProvinceLabel(province),
        }));
    }, [fallbackCityOptions, provinces, resolveProvinceLabel]);
    const districtOptions = useMemo(() => {
        if (!districts.length) {
            return fallbackDistrictOptions;
        }

        return districts.map((district) => ({
            value: district.district_code,
            label: resolveDistrictLabel(district),
        }));
    }, [districts, fallbackDistrictOptions, resolveDistrictLabel]);
    const precinctOptions = useMemo(() => {
        if (!communes.length) {
            return fallbackPrecinctOptions;
        }

        return communes.map((commune) => ({
            value: commune.commune_code,
            label: resolveCommuneLabel(commune),
        }));
    }, [communes, fallbackPrecinctOptions, resolveCommuneLabel]);
    const resolvedProvince = useMemo(() => {
        if (!provinces.length) {
            return null;
        }

        if (data.province_code) {
            return (
                provinces.find((province) => province.province_code === data.province_code) ?? null
            );
        }

        if (data.city) {
            return (
                provinces.find(
                    (province) =>
                        province.province_en === data.city || province.province_kh === data.city
                ) ?? null
            );
        }

        return null;
    }, [data.city, data.province_code, provinces]);
    const resolvedDistrict = useMemo(() => {
        if (!districts.length) {
            return null;
        }

        if (data.district_code) {
            return (
                districts.find((district) => district.district_code === data.district_code) ?? null
            );
        }

        if (data.district) {
            return (
                districts.find(
                    (district) =>
                        district.district_en === data.district ||
                        district.district_kh === data.district
                ) ?? null
            );
        }

        return null;
    }, [data.district, data.district_code, districts]);
    const resolvedCommune = useMemo(() => {
        if (!communes.length) {
            return null;
        }

        if (data.commune_code) {
            return communes.find((commune) => commune.commune_code === data.commune_code) ?? null;
        }

        if (data.precinct) {
            return (
                communes.find(
                    (commune) =>
                        commune.commune_en === data.precinct || commune.commune_kh === data.precinct
                ) ?? null
            );
        }

        return null;
    }, [communes, data.commune_code, data.precinct]);
    const isFilled = (value) => String(value ?? "").trim().length > 0;
    const isFormReady =
        isFilled(data.name) &&
        isFilled(data.email) &&
        isFilled(data.phone) &&
        isFilled(data.country) &&
        (isFilled(data.province_code) || isFilled(data.city)) &&
        (isFilled(data.district_code) || isFilled(data.district)) &&
        (isFilled(data.commune_code) || isFilled(data.precinct)) &&
        isFilled(data.address);

    useEffect(() => {
        const resolved = locationOptions.provinces ?? [];

        if (resolved.length > 0) {
            setProvinces(resolved);
            return;
        }

        let cancelled = false;
        setLoadingProvinces(true);

        locationService
            .getProvinces("KH")
            .then((items) => {
                if (!cancelled) {
                    setProvinces(items ?? []);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setProvinces([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingProvinces(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [locationOptions.provinces]);

    useEffect(() => {
        if (!resolvedProvince) {
            return;
        }

        const resolvedLabel = resolveProvinceLabel(resolvedProvince);
        const needsSync =
            data.province_code !== resolvedProvince.province_code ||
            data.province_id !== resolvedProvince.id ||
            (resolvedLabel && data.city !== resolvedLabel);

        if (!needsSync) {
            return;
        }

        setData((current) => ({
            ...current,
            province_code: resolvedProvince.province_code ?? "",
            province_id: resolvedProvince.id ?? null,
            city: resolveProvinceLabel(resolvedProvince) || current.city,
        }));
    }, [
        resolvedProvince,
        data.province_code,
        data.province_id,
        data.city,
        setData,
        resolveProvinceLabel,
    ]);

    useEffect(() => {
        const provinceCode = resolvedProvince?.province_code ?? data.province_code ?? "";

        if (!provinceCode) {
            setDistricts([]);
            setCommunes([]);
            return;
        }

        let cancelled = false;
        setDistricts([]);
        setCommunes([]);
        setLoadingDistricts(true);

        locationService
            .getDistricts(provinceCode)
            .then((items) => {
                if (!cancelled) {
                    setDistricts(items ?? []);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setDistricts([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingDistricts(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [resolvedProvince, data.province_code]);

    useEffect(() => {
        if (!resolvedDistrict) {
            return;
        }

        const resolvedLabel = resolveDistrictLabel(resolvedDistrict);
        const needsSync =
            data.district_code !== resolvedDistrict.district_code ||
            data.district_id !== resolvedDistrict.id ||
            (resolvedLabel && data.district !== resolvedLabel);

        if (!needsSync) {
            return;
        }

        setData((current) => ({
            ...current,
            district_code: resolvedDistrict.district_code ?? "",
            district_id: resolvedDistrict.id ?? null,
            district: resolveDistrictLabel(resolvedDistrict) || current.district,
        }));
    }, [
        resolvedDistrict,
        data.district_code,
        data.district_id,
        data.district,
        setData,
        resolveDistrictLabel,
    ]);

    useEffect(() => {
        const districtCode = resolvedDistrict?.district_code ?? data.district_code ?? "";

        if (!districtCode) {
            setCommunes([]);
            return;
        }

        let cancelled = false;
        setCommunes([]);
        setLoadingCommunes(true);

        locationService
            .getCommunes(districtCode)
            .then((items) => {
                if (!cancelled) {
                    setCommunes(items ?? []);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setCommunes([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingCommunes(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [resolvedDistrict, data.district_code]);

    useEffect(() => {
        if (!resolvedCommune) {
            return;
        }

        const resolvedLabel = resolveCommuneLabel(resolvedCommune);
        const needsSync =
            data.commune_code !== resolvedCommune.commune_code ||
            data.commune_id !== resolvedCommune.id ||
            (resolvedLabel && data.precinct !== resolvedLabel);

        if (!needsSync) {
            return;
        }

        setData((current) => ({
            ...current,
            commune_code: resolvedCommune.commune_code ?? "",
            commune_id: resolvedCommune.id ?? null,
            precinct: resolveCommuneLabel(resolvedCommune) || current.precinct,
        }));
    }, [
        resolvedCommune,
        data.commune_code,
        data.commune_id,
        data.precinct,
        setData,
        resolveCommuneLabel,
    ]);

    const handleProvinceChange = (provinceCode) => {
        const selected = provinces.find((province) => province.province_code === provinceCode);

        setData((current) => ({
            ...current,
            province_code: provinceCode,
            province_id: selected?.id ?? null,
            city: resolveProvinceLabel(selected) || provinceCode || "",
            district: "",
            district_code: "",
            district_id: null,
            precinct: "",
            commune_code: "",
            commune_id: null,
        }));
    };

    const handleDistrictChange = (districtCode) => {
        const selected = districts.find((district) => district.district_code === districtCode);

        setData((current) => ({
            ...current,
            district_code: districtCode,
            district_id: selected?.id ?? null,
            district: resolveDistrictLabel(selected) || districtCode || "",
            precinct: "",
            commune_code: "",
            commune_id: null,
        }));
    };

    const handleCommuneChange = (communeCode) => {
        const selected = communes.find((commune) => commune.commune_code === communeCode);

        setData((current) => ({
            ...current,
            commune_code: communeCode,
            commune_id: selected?.id ?? null,
            precinct: resolveCommuneLabel(selected) || communeCode || "",
        }));
    };

    return (
        <form
            onSubmit={handleSubmit}
            className="mt-4 space-y-4 sm:mt-6 pb-[calc(80px+env(safe-area-inset-bottom))] sm:pb-0"
            noValidate
        >
            <FormInputField
                label={t("checkout.forms.labels.fullName", "Full name")}
                name="name"
                placeholder={t("checkout.forms.placeholders.fullName", "Full name")}
                value={data.name}
                onChange={(val) => setData("name", val)}
                required
                error={shownErrors.name}
            />

            <FormInputField
                label={t("checkout.forms.labels.email", "Email")}
                name="email"
                type="email"
                placeholder={t("checkout.forms.placeholders.email", "Email address")}
                value={data.email}
                onChange={(val) => setData("email", val)}
                required
                error={shownErrors.email}
            />

            <PhoneNumberInput
                id="phone"
                label={t("checkout.forms.labels.phone", "Phone")}
                value={data.phone ?? ""}
                onChange={(val) => setData("phone", val)}
                countryCode={data.phone_country_code ?? phoneCountries[0].code}
                onCountryChange={(val) => setData("phone_country_code", val)}
                countries={phoneCountries}
                required
                error={shownErrors.phone}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormSelectField
                    label={t("checkout.forms.labels.country", "Country")}
                    placeholder={t("checkout.forms.placeholders.country", "Country")}
                    options={countryOptions}
                    value={data.country}
                    onChange={(val) => setData("country", val)}
                    required
                    error={shownErrors.country}
                />

                <FormSelectField
                    label={t("checkout.forms.labels.city", "Province / City")}
                    placeholder={t("checkout.forms.placeholders.city", "Province / City")}
                    options={provinceOptions}
                    value={data.province_code ?? ""}
                    onChange={handleProvinceChange}
                    disabled={loadingProvinces}
                    required
                    error={shownErrors.city}
                />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormSelectField
                    label={t("checkout.forms.labels.district", "District")}
                    placeholder={t("checkout.forms.placeholders.district", "District")}
                    options={districtOptions}
                    value={data.district_code ?? ""}
                    onChange={handleDistrictChange}
                    disabled={!data.province_code || loadingDistricts}
                    required
                    error={shownErrors.district}
                />

                <FormSelectField
                    label={t("checkout.forms.labels.precinct", "Precinct")}
                    placeholder={t("checkout.forms.placeholders.precinct", "Precinct")}
                    options={precinctOptions}
                    value={data.commune_code ?? ""}
                    onChange={handleCommuneChange}
                    disabled={!data.district_code || loadingCommunes}
                    required
                    error={shownErrors.precinct}
                />
            </div>

            <FormInputField
                label={t("checkout.forms.labels.street", "Street")}
                placeholder={streetPlaceholder}
                value={data.address}
                onChange={(val) => setData("address", val)}
                required
                error={shownErrors.address}
            />

            <div className="space-y-3">
                <p className="text-sm font-medium">{addressTypeLabel}</p>

                <div className="flex gap-6">
                    <Radio
                        label={homeLabel}
                        name="address_type"
                        value="home"
                        checked={data.type === "home"}
                        onChange={(val) => setData("type", val)}
                    />
                    <Radio
                        label={officeLabel}
                        name="address_type"
                        value="office"
                        checked={data.type === "office"}
                        onChange={(val) => setData("type", val)}
                    />
                </div>

                <Checkbox
                    className="mt-6"
                    label={setDefaultLabel}
                    checked={Boolean(data.is_default)}
                    onChange={(val) => setData("is_default", val)}
                />
            </div>

            <div className="fixed inset-x-0 bottom-0 mt-6 bg-white pt-4 pb-4 px-4 flex flex-col-reverse gap-3 shadow-[1px_0px_6px_0px_#0000001A] sm:shadow-none sm:static sm:mx-0 sm:px-0 sm:pb-0 sm:flex-row sm:justify-end">
                {showCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="hidden items-center justify-center rounded-full border px-14 py-3 text-sm font-medium bg-[#F2F2F2] text-[#808080] sm:inline-flex"
                    >
                        {cancelLabel}
                    </button>
                )}
                <button
                    type="submit"
                    disabled={processing || !isFormReady}
                    className="w-full items-center justify-center rounded-full bg-[#DB1A21] px-14 py-3 text-sm font-medium text-white hover:bg-[#b5151f] disabled:bg-[#E6E6E6] disabled:text-gray-400 disabled:hover:bg-[#E6E6E6] sm:w-auto"
                >
                    {submitLabel}
                </button>
            </div>
        </form>
    );
}
