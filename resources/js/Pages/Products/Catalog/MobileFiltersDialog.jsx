import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { Fragment } from "react";

import CloseButtonIcon from "@/assets/icons/close-button.svg";
import { useI18n } from "@/Contexts/I18nContext";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";

import FiltersContent from "./FiltersContent";

const MobileFiltersDialog = ({
    filters,
    isOpen,
    onClose,
    showBanner = true,
    pageType = "category",
}) => {
    const { t } = useI18n();
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);
    const clearAll = useCatalogFiltersStore((s) => s.clearAll);

    const handleClose = () => {
        if (typeof onClose === "function") {
            onClose();
        }
    };

    const handleApply = () => {
        applyFilters();
        handleClose();
    };

    const handleClearAll = () => {
        clearAll();
        applyFilters();
        handleClose();
    };

    return (
        <Transition show={isOpen} as={Fragment} appear>
            <Dialog as="div" className="relative z-50 lg:hidden" onClose={onClose ?? (() => {})}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40 backdrop-blur-[1px]" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 flex justify-end">
                        <TransitionChild
                            as={Fragment}
                            enter="transform transition ease-in-out duration-300"
                            enterFrom="translate-x-full"
                            enterTo="translate-x-0"
                            leave="transform transition ease-in-out duration-300"
                            leaveFrom="translate-x-0"
                            leaveTo="translate-x-full"
                        >
                            <DialogPanel className="flex h-[100dvh] min-h-[100dvh] max-h-[100dvh] w-[90%] max-w-[456px] flex-col overflow-hidden bg-white shadow-2xl">
                                <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                                    <p className="text-lg font-semibold text-gray-900">
                                        {t("catalog.filtersHeading", "Filters")}
                                    </p>
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex h-9 w-9 items-center justify-center"
                                        aria-label={t("catalog.closeFilters", "Close filters")}
                                    >
                                        <img
                                            src={CloseButtonIcon}
                                            alt={t("catalog.closeFilters", "Close filters")}
                                        />
                                    </button>
                                </div>
                                <div className="flex-1 overflow-y-auto px-5 lg:py-4 min-h-0 pb-4">
                                    <div className="flex flex-col">
                                        <FiltersContent
                                            filters={filters}
                                            showBanner={showBanner}
                                            autoApply={false}
                                            pageType={pageType}
                                        />
                                    </div>
                                </div>
                                <div className="px-5 py-4">
                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={handleClearAll}
                                            className="flex-1 rounded-full border border-[#DB1A21] bg-white px-4 py-3 text-base font-medium text-[#DB1A21] transition"
                                        >
                                            {t("catalog.clearFilters", "Clear All")}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleApply}
                                            className="flex-1 rounded-full bg-[#DB1A21] px-4 py-3 text-base font-medium text-white shadow-sm transition hover:bg-rose-500"
                                        >
                                            {t("catalog.applyFilters", "Apply")}
                                        </button>
                                    </div>
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
};

export default MobileFiltersDialog;
