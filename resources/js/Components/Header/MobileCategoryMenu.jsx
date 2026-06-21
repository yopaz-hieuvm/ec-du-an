import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { Fragment, useMemo, useState } from "react";
import { Link } from "@inertiajs/react";
import CloseButton from "@/assets/icons/close-button.svg";
import { buildCategoryItems } from "@/utils/categoryMenu";
import { useI18n } from "@/Contexts/I18nContext";
import logo from "@/assets/logo-metmall.webp";
import CategoryMenuButton from "../Menu/CategoryMenuButton";
import chevronDown from "@/assets/icons/chevron-down.svg";
import CategoryListMobile from "../Menu/CategoryListMobile";

export default function MobileCategoryMenu({ open, onClose, categories, title }) {
    const { t } = useI18n();
    const resolvedTitle = title ?? t("catalog.sections.categories", "All Categories");
    const homeLabel = t("navigation.home", { fallback: "Home" });
    const storesLabel = t("navigation.stores", { fallback: "Stores" });
    const pagesLabel = t("navigation.pages", { fallback: "Pages" });
    const blogLabel = t("navigation.blog", { fallback: "Blog" });
    const contactLabel = t("navigation.contact", { fallback: "Contact Us" });
    const categoryItems = useMemo(() => buildCategoryItems(categories), [categories]);
    const [expandedCategoryId, setExpandedCategoryId] = useState(null);
    const [showCategories, setShowCategories] = useState(false);
    const homeHref = "/";
    const sellerHref = "/seller";
    const contactHref = "/contact-us";
    const newsHref = "/news";
    const navItems = [
        { label: homeLabel, href: homeHref },
        { label: storesLabel, href: sellerHref },
        { label: pagesLabel, href: "#", hasDropdown: true },
        { label: blogLabel, href: newsHref },
        { label: contactLabel, href: contactHref },
    ];

    const toggleExpanded = (categoryId) => {
        setExpandedCategoryId((previous) => (previous === categoryId ? null : categoryId));
    };

    return (
        <Transition show={open} as={Fragment} appear>
            <Dialog as="div" className="relative z-[70] lg:hidden" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 flex justify-start">
                        <TransitionChild
                            as={Fragment}
                            enter="transform transition ease-in-out duration-300"
                            enterFrom="-translate-x-full"
                            enterTo="translate-x-0"
                            leave="transform transition ease-in-out duration-300"
                            leaveFrom="translate-x-0"
                            leaveTo="-translate-x-full"
                        >
                            <DialogPanel className="flex h-full w-11/12 flex-col overflow-auto bg-[#FAFAFA] shadow-2xl px-5 py-4">
                                <div className="flex items-center justify-between mb-5">
                                    <DialogTitle className="flex items-center justify-center gap-2 text-base font-semibold text-gray-900">
                                        <span className="flex w-[110px] h-[31px] items-center justify-center rounded-xl">
                                            <img
                                                src={logo}
                                                alt="Metmall"
                                                width="110"
                                                height="31"
                                                className="h-full w-full object-contain"
                                                decoding="async"
                                            />
                                        </span>
                                    </DialogTitle>
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex h-9 w-9 items-center justify-center"
                                        aria-label="Close menu"
                                    >
                                        <img src={CloseButton} alt="Close" />
                                    </button>
                                </div>

                                <CategoryMenuButton
                                    label={resolvedTitle}
                                    isOpen={showCategories}
                                    onClick={() => {
                                        setShowCategories((prev) => !prev);
                                        setExpandedCategoryId(null);
                                    }}
                                />

                                {showCategories && (
                                    <CategoryListMobile
                                        categories={categoryItems}
                                        expandedCategoryId={expandedCategoryId}
                                        onToggleExpand={toggleExpanded}
                                        onClose={onClose}
                                    />
                                )}

                                <div className="bg-white rounded-[6px] mt-4">
                                    {navItems.map((item) => (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            className={`flex items-center justify-between gap-1 rounded-full p-4 text-[14px] text-[#4D4D4D] font-normal transition`}
                                        >
                                            {item.label}
                                            {item.hasDropdown && (
                                                <img
                                                    src={chevronDown}
                                                    alt="chevron"
                                                    className="h-4 w-4"
                                                />
                                            )}
                                        </Link>
                                    ))}
                                </div>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
