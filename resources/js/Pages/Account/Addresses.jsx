import { useCallback, useEffect, useMemo, useRef } from "react";
import { Head, Link, router, useForm } from "@inertiajs/react";
import AccountLayout from "@/Layouts/AccountLayout";
import plusWhite from "@/assets/icons/plus-white.svg";
import AddressCard from "@/Components/Account/AddressCard";
import { useAddressModal } from "@/hooks/useAddressModal";
import AddressModal from "./Addresses/AddressModal";
import ConfirmationDialog from "@/Components/Modals/ConfirmationDialog";
import arrowLeft from "@/assets/icons/arrow-left.svg";
import { showToast } from "@/utils/toast";
import { useI18n } from "@/Contexts/I18nContext";

export default function Addresses({ addresses = [], provinceOptions = [] }) {
    const modal = useAddressModal();
    const hasInitializedRef = useRef(false);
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

    const locationOptions = useMemo(() => {
        const uniqueOptions = (values, fallback = []) => {
            const merged = [...values.filter(Boolean), ...fallback];
            return Array.from(new Set(merged)).map((value) => ({
                value,
                label: value,
            }));
        };

        const provinces = (provinceOptions ?? []).map((province) => ({
            id: province?.id ?? null,
            province_code: province?.province_code ?? "",
            province_en: province?.province_en ?? "",
            province_kh: province?.province_kh ?? "",
        }));

        const countryOptions = uniqueOptions(
            addresses.map((item) => item.country),
            ["KH"]
        ).map((option) => ({
            ...option,
            label:
                option.value === "KH"
                    ? t("checkout.forms.countries.cambodia", "Cambodia")
                    : option.label,
        }));

        const provinceNames = provinces.map(resolveProvinceLabel).filter(Boolean);

        return {
            countries: countryOptions,
            provinces,
            cities: uniqueOptions(
                addresses.map((item) => item.city),
                provinceNames.length ? provinceNames : ["Phnom Penh"]
            ),
            districts: uniqueOptions(
                addresses.map((item) => item.district),
                ["Chamkar Mon", "Daun Penh"]
            ),
            precincts: uniqueOptions(
                addresses.map((item) => item.precinct),
                ["Tonle Bassac", "Wat Phnom"]
            ),
        };
    }, [addresses, provinceOptions, resolveProvinceLabel, t]);

    const buildDefaultValues = useCallback(
        (overrides = {}) => ({
            name: "",
            email: "",
            phone: "",
            phone_country_code: "+855",
            country: locationOptions.countries?.[0]?.value ?? "KH",
            city: "",
            province_id: null,
            province_code: "",
            district: "",
            district_id: null,
            district_code: "",
            precinct: "",
            commune_id: null,
            commune_code: "",
            address: "",
            type: "",
            is_default: addresses.length === 0,
            ...overrides,
        }),
        [addresses.length, locationOptions]
    );

    const form = useForm(buildDefaultValues());

    const { clearErrors, post, put, processing, setData } = form;

    const mapAddressToForm = useCallback(
        (address) =>
            buildDefaultValues({
                name: address?.name ?? "",
                email: address?.email ?? "",
                phone: address?.phone_raw ?? address?.phone ?? "",
                phone_country_code: address?.phone_country_code ?? "+855",
                country: address?.country ?? locationOptions.countries?.[0]?.value ?? "KH",
                city: address?.city ?? "",
                province_id: address?.province_id ?? null,
                province_code: address?.province_code ?? "",
                district: address?.district ?? "",
                district_id: address?.district_id ?? null,
                district_code: address?.district_code ?? "",
                precinct: address?.precinct ?? "",
                commune_id: address?.commune_id ?? null,
                commune_code: address?.commune_code ?? "",
                address: address?.address ?? "",
                type: address?.type ?? "home",
                is_default: Boolean(address?.is_default),
            }),
        [buildDefaultValues, locationOptions]
    );

    const resetForm = useCallback(
        (values = {}) => {
            setData(() => buildDefaultValues(values));
            clearErrors();
        },
        [buildDefaultValues, clearErrors, setData]
    );

    useEffect(() => {
        if (!modal.open) {
            clearErrors();
            hasInitializedRef.current = false; // reset trạng thái
            return;
        }

        if (!hasInitializedRef.current) {
            hasInitializedRef.current = true;

            if (modal.editingAddress) {
                setData(() => mapAddressToForm(modal.editingAddress));
            } else {
                resetForm();
            }
        }
    }, [modal.open, modal.editingAddress, mapAddressToForm, resetForm, clearErrors, setData]);

    const handleSubmit = (event) => {
        event.preventDefault();

        const successMessage = modal.editingAddress
            ? t("addresses.addressUpdated", "Address updated successfully.")
            : t("addresses.addressAdded", "Address added successfully.");

        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                showToast(successMessage, { type: "success" });
                handleCloseModal();
            },
        };

        if (modal.editingAddress) {
            put(route("account.addresses.update", { address: modal.editingAddress.id }), options);
        } else {
            post(route("account.addresses.store"), options);
        }
    };

    const handleCloseModal = () => {
        modal.close();
        resetForm();
    };

    const handleDelete = () => {
        if (!modal.deletingAddress?.id) {
            return;
        }

        router.delete(route("account.addresses.destroy", { address: modal.deletingAddress.id }), {
            preserveScroll: true,
            onSuccess: () => {
                showToast(t("addresses.addressDeleted", "Address deleted."), { type: "success" });
                modal.closeDelete();

                if (modal.editingAddress?.id === modal.deletingAddress.id) {
                    handleCloseModal();
                }
            },
        });
    };

    return (
        <>
            <Head title={t("addresses.pageTitle", "My Addresses")} />
            <AccountLayout
                title={t("addresses.title", "Addresses")}
                active="account.addresses"
                showMobileMenu={false}
                showMobileFooter={false}
            >
                <section className="space-y-5">
                    <div className="flex items-center justify-between lg:hidden">
                        <Link
                            href={route("account.overview")}
                            aria-label="Back to account overview"
                        >
                            <img src={arrowLeft} alt="" className="h-6 w-6" />
                        </Link>
                        <h2 className="text-base font-medium text-gray-900">
                            {t("addresses.title", "Addresses")}
                        </h2>
                        <span className="h-8 w-8" aria-hidden="true" />
                    </div>

                    <div className="hidden justify-end lg:flex">
                        <button
                            onClick={modal.openAdd}
                            className="flex items-center gap-2 rounded-[5px] bg-[#DB1A21] px-[10px] py-2 text-sm font-medium text-white transition hover:bg-[#b5151f]"
                        >
                            <img
                                src={plusWhite}
                                alt={t("addresses.addNewAction", "Add new address")}
                            />
                            {t("addresses.addNewAction", "Add new address")}
                        </button>
                    </div>
                    <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
                        {addresses.map((address) => (
                            <AddressCard
                                key={address.id}
                                address={address}
                                onEdit={modal.openEdit}
                                onDelete={modal.openDelete}
                            />
                        ))}
                    </div>
                    <div className="lg:hidden">
                        <button
                            onClick={modal.openAdd}
                            className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#DB1A21] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#b5151f]"
                        >
                            <img
                                src={plusWhite}
                                alt={t("addresses.addNewAction", "Add new address")}
                                className="h-4 w-4"
                            />
                            {t("addresses.addNewAction", "Add new address")}
                        </button>
                    </div>
                </section>
            </AccountLayout>

            <AddressModal
                open={modal.open}
                onClose={handleCloseModal}
                address={modal.editingAddress}
                onSubmit={handleSubmit}
                form={form}
                locationOptions={locationOptions}
                processing={processing}
            />

            <ConfirmationDialog
                open={modal.deleteOpen}
                onClose={modal.closeDelete}
                onConfirm={handleDelete}
                title={t(
                    "addresses.deleteConfirmTitle",
                    "Are you sure you want to delete this address?"
                )}
                description={t(
                    "addresses.deleteConfirmDescription",
                    "This address will be removed permanently. Continue?"
                )}
                cancelLabel={t("addresses.cancel", "Cancel")}
                variant="danger"
                confirmLabel={t("addresses.delete", "Delete")}
                cancelButtonClassName="flex-1 rounded-full bg-[#F2F2F2] px-[45px] lg:px-[63px] py-[13px] text-sm leading-[130%] font-medium text-gray-500 transition hover:bg-gray-100"
                confirmButtonClassName="flex-1 rounded-full bg-[#DB1A21] px-[45px] lg:px-[63px] py-[13px] text-sm leading-[130%] font-medium text-white transition hover:bg-[#b5151f]"
            />
        </>
    );
}
