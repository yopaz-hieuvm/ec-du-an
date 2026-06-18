import { useState } from "react";
import AddressesIcon from "./AddressesIcon";
import threeDotsIcon from "@/assets/icons/three-dots.svg";
import { useI18n } from "@/Contexts/I18nContext";

function getTagClass(tag) {
    switch (tag.toLowerCase()) {
        case "home":
            return "px-3 py-1 rounded-full text-white uppercase bg-[linear-gradient(94.62deg,#DF5475_8.22%,rgba(237,26,77,0.55)_91.23%)]";

        case "office":
            return "px-3 py-1 rounded-full text-white uppercase bg-[linear-gradient(90deg,#1D98BE_50.63%,rgba(29,152,190,0.79)_100%)]";

        case "default":
            return "px-[6px] py-[2px] text-[10px] font-normal rounded-[3px] bg-white text-[#DB1A21] border border-[#DB1A21]";

        default:
            return "";
    }
}

function InfoRow({ icon, value, textClassName = "" }) {
    return (
        <div className="flex items-start gap-3">
            <span className="shrink-0">
                <AddressesIcon name={icon} />
            </span>
            <p className={textClassName}>{value}</p>
        </div>
    );
}

export default function AddressCard({ address, onEdit, onDelete }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const { t } = useI18n();
    const tagLabels = {
        home: t("addresses.home", "Home"),
        office: t("addresses.office", "Office"),
        default: t("addresses.default", "Default"),
    };

    const closeMenu = () => setIsMenuOpen(false);
    const handleEdit = () => {
        closeMenu();
        onEdit?.(address);
    };
    const handleDelete = () => {
        closeMenu();
        onDelete?.(address);
    };

    return (
        <article className="relative rounded-[8px] sm:rounded-[6px] border border-gray-100 bg-white p-6 shadow-[0px_1px_6px_0px_#0000001A] transition hover:shadow-md">
            <div className="flex items-center justify-between gap-3 lg:justify-normal sm:items-center">
                <div>
                    <h3 className="text-sm font-semibold text-gray-900 sm:text-base">
                        {address.name}
                    </h3>
                </div>

                <div className="hidden lg:flex flex-wrap gap-2">
                    {address.tags.map((tag) => {
                        const normalized = (tag ?? "").toLowerCase();
                        const label = tagLabels[normalized] ?? tag;

                        return (
                            <span
                                key={`${tag}-${label}`}
                                className={`flex items-center justify-center text-xs font-medium ${getTagClass(tag)}`}
                            >
                                {label}
                            </span>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => setIsMenuOpen(true)}
                    className="inline-flex h-8 w-8 items-center justify-center bg-white text-gray-500 lg:hidden"
                    aria-label="Open address actions"
                    aria-haspopup="true"
                    aria-expanded={isMenuOpen}
                >
                    <img src={threeDotsIcon} alt="" className="h-6 w-6" />
                </button>
            </div>

            <div className="mt-4 space-y-4 lg:border-b-[0.5px] lg:border-[#E6E6E6] pb-5 text-xs text-[#808080] sm:mt-4 sm:text-sm">
                <InfoRow icon="phone" value={address.phone} />
                <InfoRow icon="email" value={address.email} />
                <InfoRow
                    icon="location"
                    value={address.street}
                    textClassName="line-clamp-2 min-h-[2.5rem] leading-5"
                />
            </div>

            <div className="lg:hidden block">
                <div className="flex flex-wrap gap-2">
                    {address.tags.map((tag) => {
                        const normalized = (tag ?? "").toLowerCase();
                        const label = tagLabels[normalized] ?? tag;

                        return (
                            <span
                                key={`${tag}-${label}-mobile`}
                                className={`flex items-center justify-center text-[8px] sm:text-xs font-medium ${getTagClass(tag)}`}
                            >
                                {label}
                            </span>
                        );
                    })}
                </div>
            </div>

            <div className="hidden mt-4 lg:flex lg:grid-cols-2 gap-2 sm:mt-6 sm:gap-3">
                <button
                    type="button"
                    onClick={handleEdit}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#FFF1F0] px-4 py-2 text-sm font-semibold text-[#A8071A]"
                >
                    <AddressesIcon name="edit" />
                    {t("addresses.edit", "Edit")}
                </button>

                <button
                    type="button"
                    onClick={handleDelete}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-[#A8071A] bg-white px-4 py-2 text-sm font-semibold text-[#A8071A]"
                >
                    <AddressesIcon name="delete" />
                    {t("addresses.delete", "Delete")}
                </button>
            </div>

            {isMenuOpen && (
                <>
                    <button
                        type="button"
                        className="fixed inset-0 z-10 cursor-default"
                        onClick={closeMenu}
                    />
                    <div className="absolute right-5 top-14 z-30 lg:hidden">
                        <div className="pointer-events-none absolute -top-[6px] right-4 z-20 h-3 w-3 rotate-45 bg-white border-l border-t border-gray-100" />
                        <div className="relative z-10 w-40 rounded-xl border border-gray-100 bg-white py-2 shadow-xl">
                            <button
                                type="button"
                                onClick={handleDelete}
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm font-medium text-[#A8071A] hover:bg-[#FFF1F0]"
                            >
                                <AddressesIcon name="delete" />
                                {t("addresses.delete", "Delete")}
                            </button>
                            <button
                                type="button"
                                onClick={handleEdit}
                                className="flex w-full items-center gap-2 px-4 py-2 text-sm font-medium text-[#A8071A] hover:bg-gray-50"
                            >
                                <AddressesIcon name="edit" />
                                {t("addresses.edit", "Edit")}
                            </button>
                        </div>
                    </div>
                </>
            )}
        </article>
    );
}
