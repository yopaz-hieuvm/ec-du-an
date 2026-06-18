import { Fragment } from "react";
import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import closeIcon from "@/assets/icons/close-white.svg";
import arrowLeft from "@/assets/icons/arrow-left.svg";
import AddressForm from "./AddressForm";
import { useI18n } from "@/Contexts/I18nContext";

export default function AddressModal({
    open,
    onClose,
    address,
    onSubmit,
    form,
    locationOptions,
    processing,
}) {
    const { t } = useI18n();
    const isEdit = Boolean(address);
    const mobileTitle = isEdit
        ? t("addresses.updateAddressAction", "Update address")
        : t("addresses.addNewAction", "Add new address");
    const desktopTitle = isEdit
        ? t("addresses.updateAddressTitle", "Update Address")
        : t("addresses.addNewAddress", "Add New Address");
    const submitLabel = isEdit ? t("addresses.save", "Save") : t("addresses.add", "Add");

    return (
        <Transition appear show={open} as={Fragment}>
            <Dialog as="div" className="relative z-40 lg:z-50" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 hidden bg-black/40 lg:block" />
                </TransitionChild>

                <div className="fixed inset-0 flex items-stretch justify-stretch p-0 pt-[72px] lg:items-center lg:justify-center lg:p-4">
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                    >
                        <DialogPanel className="relative h-[calc(100vh-72px)] w-full bg-white shadow-none lg:h-auto lg:max-w-[951px] lg:rounded-[8px] lg:shadow-xl">
                            <div className="flex items-center gap-3 p-4 lg:hidden">
                                <button type="button" onClick={onClose} aria-label="Back">
                                    <img src={arrowLeft} alt="" className="h-6 w-6" />
                                </button>
                                <DialogTitle className="text-base font-medium text-gray-900 flex items-center justify-center w-full">
                                    {mobileTitle}
                                </DialogTitle>
                            </div>

                            <div className="relative hidden items-center justify-between border-b px-6 py-4 lg:flex">
                                <DialogTitle className="text-2xl font-semibold text-gray-900">
                                    {desktopTitle}
                                </DialogTitle>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="absolute right-0 top-[-50px] rounded-full bg-[#FFFFFF1F] p-[10px]"
                                    aria-label="Close"
                                >
                                    <img
                                        src={closeIcon}
                                        alt="Close"
                                        className="h-[18px] w-[18px]"
                                    />
                                </button>
                            </div>
                            <div className="h-[calc(100%-131px)] overflow-auto px-4 py-4 lg:py-4 lg:h-auto lg:max-h-[70vh] lg:px-6">
                                <AddressForm
                                    defaultValues={address}
                                    onCancel={onClose}
                                    onSubmit={onSubmit}
                                    submitLabel={submitLabel}
                                    form={form}
                                    locationOptions={locationOptions}
                                    processing={processing}
                                />
                            </div>
                        </DialogPanel>
                    </TransitionChild>
                </div>
            </Dialog>
        </Transition>
    );
}
