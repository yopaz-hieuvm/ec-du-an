import { useEffect, useRef, useState } from "react";
import { useI18n } from "@/Contexts/I18nContext";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import ChevronDown from "@/assets/icons/chevron-down.svg";

const SortDropdown = () => {
    const dropdownRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);
    const { t } = useI18n();

    const SORT_OPTIONS = [
        { label: t("catalog.sortOldest", "Oldest"), value: "oldest" },
        { label: t("catalog.sortLatest", "Latest"), value: "latest" },
        { label: t("catalog.sortPriceLowHigh", "Price: low to high"), value: "price-asc" },
        { label: t("catalog.sortPriceHighLow", "Price: high to low"), value: "price-desc" },
        { label: t("catalog.sortNameAsc", "Name: A - Z"), value: "name-asc" },
        { label: t("catalog.sortNameDesc", "Name: Z - A"), value: "name-desc" },
        { label: t("catalog.sortRatingLowHigh", "Rating: low to high"), value: "rating-asc" },
        { label: t("catalog.sortRatingHighLow", "Rating: high to low"), value: "rating-desc" },
    ];
    const longestLabel = SORT_OPTIONS.reduce(
        (longest, option) => (option.label.length > longest.length ? option.label : longest),
        ""
    );

    /** Zustand store */
    const sort = useCatalogFiltersStore((s) => s.filters.sort);
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);

    /** Determine active option */
    const activeOption = SORT_OPTIONS.find((o) => o.value === sort) || SORT_OPTIONS[0];

    /** Click outside to close */
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") setIsOpen(false);
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    /** Handle change */
    const handleSelect = (value) => {
        setFilter("sort", value);
        setIsOpen(false);
        applyFilters(); // auto navigate
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="inline-grid h-[41px] lg:h-[45px] items-center rounded border border-gray-200 bg-white px-4 text-sm font-medium text-[#4D4D4D] shadow-sm transition focus:outline-none"
                aria-haspopup="listbox"
                aria-expanded={isOpen}
            >
                <span className="invisible whitespace-nowrap col-start-1 row-start-1">
                    {longestLabel}
                    <span className="inline-block w-[22px]" aria-hidden />
                </span>
                <span className="col-start-1 row-start-1 flex items-center justify-between gap-3">
                    <span className="whitespace-nowrap">{activeOption.label}</span>
                    <img
                        src={ChevronDown}
                        alt="chevron-down"
                        className={`h-[14px] w-[14px] transition-transform ${
                            isOpen ? "rotate-180" : ""
                        }`}
                    />
                </span>
            </button>

            {isOpen && (
                <div className="absolute right-0 z-30 mt-3 w-full border rounded-[6px] border-gray-100 bg-white py-2 shadow-[0_8px_40px_rgba(0,0,0,0.12)]">
                    <ul role="listbox" className="max-h-80 overflow-auto py-1">
                        {SORT_OPTIONS.map((option) => {
                            const isActive = option.value === activeOption.value;

                            return (
                                <button
                                    type="button"
                                    key={option.value}
                                    role="option"
                                    aria-selected={isActive}
                                    className={[
                                        "block whitespace-nowrap px-5 py-2 text-sm transition",
                                        isActive
                                            ? "font-semibold text-[#A8071A]"
                                            : "text-[#4D4D4D] hover:text-[#A8071A] hover:cursor-pointer",
                                    ].join(" ")}
                                    onClick={() => handleSelect(option.value)}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
};

export default SortDropdown;
