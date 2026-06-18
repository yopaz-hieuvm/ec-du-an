import { useEffect, useMemo, useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";
import addressIcon from "@/assets/icons/address.svg";
import phoneIcon from "@/assets/icons/icon-phone.svg";
import mailIcon from "@/assets/icons/mail-checkout.svg";
import NewAddressForm from "./NewAddressForm";
import locationShippingService from "@/services/locationShippingService";
export const NEW_ADDRESS_OPTION = "new";

export default function ShippingInformation({
    value = {},
    onChange,
    provinces = [],
    provincesLoading = false,
    provinceError,
    countries = [],
    errors = {},
    savedAddresses = [],
    selectedAddressId = NEW_ADDRESS_OPTION,
    onSelectAddress,
    selectedSavedAddress = null,
    selectedShipping
}) {
    const { t, language } = useI18n();
    const isKhmer = language === "km-KH";
    const { auth } = usePage().props || {};
    const isAuthenticated = useMemo(() => Boolean(auth?.user), [auth]);
    const [districts, setDistricts] = useState([]);
    const [districtsLoading, setDistrictsLoading] = useState(false);
    const [communes, setCommunes] = useState([]);
    const [communesLoading, setCommunesLoading] = useState(false);
    const [postOffices, setPostOffice] = useState([]);
    const [postOfficesLoading, setPostOfficesLoading] = useState(false);

    const newAddressValue = {
        name: value.name ?? "",
        email: value.email ?? "",
        phone: value.phone ?? "",
        address_line: value.address_line ?? "",
        register_account: value.register_account ?? false,
        register_password: value.register_password ?? "",
        register_password_confirmation: value.register_password_confirmation ?? "",
        street: value.street ?? "",
        district: value.district ?? "",
        district_code: value.district_code ?? "",
        district_id: value.district_id ?? "",
        precinct: value.precinct ?? "",
        precinct_code: value.precinct_code ?? "",
        precinct_id: value.precinct_id ?? "",
        country_code: value.country_code,
        province_code: value.province_code ?? "",
        province_id: value.province_id ?? null,
        province: value.province ?? null,
        phone_country_code: value.phone_country_code,
        notes: value.notes,
        post_office: value.post_office ?? null
    };

    const normalizedSelection = savedAddresses.length > 0 ? selectedAddressId : NEW_ADDRESS_OPTION;
    const hasSavedAddresses = isAuthenticated && savedAddresses.length > 0;
    const selectionIsNew = normalizedSelection === NEW_ADDRESS_OPTION;

    useEffect(() => {
        const provinceCode = value.province_code;
        if (!provinceCode) {
            setDistricts([]);
            return;
        }

        let cancelled = false;
        setDistrictsLoading(true);
        const locate = isKhmer ? 'km' : 'en';
        locationShippingService
            .getLocationLevels(value.country_code, locate, 2, provinceCode)
            .then((data) => {
                if (!cancelled) {
                    setDistricts(data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setDistricts([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setDistrictsLoading(false);
                }
            });

        return () => {
            cancelled = true;
        };



    }, [value.province_code]);

    useEffect(() => {
        const districtCode = value.district_code;
        if (!districtCode) {
            setCommunes([]);
            return;
        }

        let cancelled = false;
        setCommunesLoading(true);
        const locate = isKhmer ? 'km' : 'en';
        locationShippingService
            .getLocationLevels(value.country_code, locate, 3, districtCode)
            .then((data) => {
                if (!cancelled) {
                    setCommunes(data);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setCommunes([]);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setCommunesLoading(false);
                }
            });
        setPostOffices(districtCode);

        return () => {
            cancelled = true;
        };
    }, [value.district_code]);

    const setPostOffices = (provinceCode) => {
        setPostOfficesLoading(true);

        locationShippingService
            .getPostOffice(provinceCode)
            .then((data) => {
                setPostOffice(data?.items);
            })
            .catch(() => {
                setPostOffice([]);
            })
            .finally(() => {
                setPostOfficesLoading(false);
            });
    };

    const handleSelectionChange = (event) => {
        const nextValue = event.target.value;
        console.log("[Checkout] Shipping selection changed", nextValue);
        onSelectAddress?.(nextValue);
    };

    const formatAddressOption = (address) => {
        const parts = [
            address.address_line,
            address.precinct,
            address.district,
            address.province,
        ]
            .filter(Boolean)
            .join(", ");

        return parts || address.label || `#${address.id}`;
    };

    return (
        <div className="w-full space-y-4 text-[#1A1A1A]">
            <h2 className="text-[16px] lg:text-[24px] font-[500]">
                {t("checkout.sections.shippingInfo", "Shipping Information")}
            </h2>

            {isAuthenticated ? (
                hasSavedAddresses ? (
                    <div className="space-y-2">
                        <label className="text-sm text-neutral-700">
                            {t("checkout.forms.selectAddress", "Select available addresses:")}
                        </label>
                        <div className="relative">
                            <select
                                className="pr-10 truncate w-full rounded-[6px] border border-[#E6E6E6] px-4 py-3 text-[14px] focus:border-[#52C41A] focus:ring-1 focus:ring-[#52C41A]/30 outline-none transition-all duration-150"
                                value={normalizedSelection}
                                onChange={handleSelectionChange}
                            >
                                <option value={NEW_ADDRESS_OPTION}>
                                    {t("checkout.forms.addNewAddress", "Add new address...")}
                                </option>
                                {savedAddresses.map((address) => (
                                    <option key={address.id} value={String(address.id)}>
                                        {formatAddressOption(address)}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                ) : null
            ) : (
                <p className="text-sm text-[#595959]">
                    {t("checkout.forms.loginPrompt", "Already have an account?")}{" "}
                    <Link
                        href={route("login")}
                        className="font-semibold text-[#A8071A] hover:underline"
                    >
                        {t("auth.login.headTitle", "Login")}
                    </Link>
                </p>
            )}

            {selectionIsNew || !hasSavedAddresses ? (
                <NewAddressForm
                    value={newAddressValue}
                    provinces={provinces}
                    provincesLoading={provincesLoading}
                    selectedShipping={selectedShipping}
                    provinceError={provinceError}
                    countries={countries}
                    districts={districts}
                    districtsLoading={districtsLoading}
                    communes={communes}
                    communesLoading={communesLoading}
                    postOffices={postOffices}
                    postOfficesLoading={postOfficesLoading}
                    errors={errors}
                    showRegisterPrompt={!isAuthenticated}
                    onChange={(next) =>
                        onChange?.({
                            ...value,
                            ...next,
                        })
                    }
                />
            ) : (
                <ExistingAddressCard address={selectedSavedAddress} />
            )}
        </div>
    );
}

function ExistingAddressCard({ address }) {
    const { t } = useI18n();

    if (!address) {
        return null;
    }
    const fullAddress = [
        address.address_line,
        address.commune_name,
        address.district_name,
        address.province_name,
    ]
        .filter(Boolean)
        .join(", ");
    const phoneLabel =
        address.phone && address.phone_country_code
            ? `${address.phone_country_code} ${address.phone}`.trim()
            : (address.phone ?? "");

    return (
        <div className="rounded-[8px] border border-dashed border-[#237804] bg-[#F6FFED] p-6 text-[#1A1A1A]">
            <div className="flex items-start justify-between">
                <div className="space-y-4">
                    <div className="flex items-center gap-[10px]">
                        <p className="text-[16px] font-[600]">{address.contact_name}</p>
                        {address.label && (
                            <span className="flex items-center justify-center rounded-[20px] bg-gradient-to-r from-[#DF5475] to-[rgba(237,26,77,0.55)] px-[10px] py-[2px] text-[9px] font-[600] text-white uppercase">
                                {address.label}
                            </span>
                        )}
                    </div>
                    <div className="flex items-center gap-[10px]">
                        <img src={phoneIcon} alt="phone" className="h-5 w-5" />
                        <span className="text-[14px] text-[#808080]">{phoneLabel}</span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                        <img src={mailIcon} alt="email" className="h-5 w-5" />
                        <span className="text-[14px] text-[#808080]">{address.email}</span>
                    </div>
                    <div className="flex items-center gap-[10px]">
                        <img src={addressIcon} alt="address" className="h-5 w-5" />
                        <span className="text-[14px] text-[#808080]">{fullAddress}</span>
                    </div>
                </div>
                {address.isDefault && (
                    <span className="rounded-md border border-rose-300 px-[5px] text-[10px] text-[#DB1A21]">
                        {t("checkout.forms.defaultLabel", "Default")}
                    </span>
                )}
            </div>
        </div>
    );
}
