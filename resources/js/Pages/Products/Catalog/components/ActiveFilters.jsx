import { useCallback } from "react";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import CloseIcon from "@/assets/icons/close-button.svg";
import { useI18n } from "@/Contexts/I18nContext";

const ActiveFilters = ({ filters = {} }) => {
    const { t, language } = useI18n();
    const isKhmer = language === "km-KH";
    const pricePrefix = t("catalog.activeFilters.pricePrefix", isKhmer ? "តម្លៃ" : "Price");
    const ratingPrefix = t("catalog.activeFilters.ratingPrefix", isKhmer ? "វាយតម្លៃ" : "Rate");
    const underLabel = t("catalog.filters.under", isKhmer ? "ក្រោម" : "Under");
    const overLabel = t("catalog.filters.over", isKhmer ? "លើ" : "Over");
    const activeFilters = Array.isArray(filters?.activeFilters) ? filters.activeFilters : [];
    const selectedBrands = useCatalogFiltersStore((s) => s.filters.brand ?? []);
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);
    const clearAll = useCatalogFiltersStore((s) => s.clearAll);

    const handleRemove = useCallback(
        (filter) => {
            if (!filter || !filter.group) {
                return;
            }

            switch (filter.group) {
                case "price":
                    setFilter("min_price", null);
                    setFilter("max_price", null);
                    break;
                case "rating":
                    setFilter("rating", null);
                    break;
                case "brand": {
                    const numericValue = Number(filter.value);
                    if (Number.isFinite(numericValue)) {
                        const nextSelection = selectedBrands.filter((id) => id !== numericValue);
                        setFilter("brand", nextSelection);
                    }
                    break;
                }
                case "categories":
                case "category":
                    setFilter("category", null);
                    break;
                case "query":
                    setFilter("q", null);
                    break;
                default:
                    setFilter(filter.group, null);
            }

            applyFilters();
        },
        [applyFilters, selectedBrands, setFilter]
    );

    const hasActiveFilters = Boolean(filters?.hasActiveFilters);

    if (!activeFilters.length) {
        return null;
    }

    const formatFilterLabel = (filter) => {
        if (!filter) {
            return "";
        }
        const findDefaultLabel = () => {
            if (typeof filter.label !== "undefined") {
                return filter.label;
            }

            if (typeof filter.value === "object" && filter.value !== null) {
                return "";
            }

            return filter.value ?? filter.group ?? "";
        };

        const defaultLabel = findDefaultLabel();

        if (filter.group === "price") {
            const localizePriceLabel = (value) => {
                if (typeof value !== "string") {
                    return value;
                }
                if (value.startsWith("Under ")) {
                    return `${underLabel} ${value.slice("Under ".length)}`;
                }
                if (value.startsWith("Over ")) {
                    return `${overLabel} ${value.slice("Over ".length)}`;
                }
                return value;
            };
            const priceValue = (() => {
                if (defaultLabel) {
                    return localizePriceLabel(defaultLabel);
                }
                const min = filter.value?.min;
                const max = filter.value?.max;
                if (min !== null && min !== undefined && max !== null && max !== undefined) {
                    return `${min} - ${max}`;
                }
                if (min !== null && min !== undefined) {
                    return `${t("catalog.activeFilters.minPrefix", "From")} ${min}`;
                }
                if (max !== null && max !== undefined) {
                    return `${t("catalog.activeFilters.maxPrefix", "Up to")} ${max}`;
                }
                return "";
            })();

            return `${pricePrefix}${priceValue ? `: ${priceValue}` : ""}`;
        }

        if (filter.group === "rating") {
            const ratingValue =
                defaultLabel && defaultLabel !== filter.group
                    ? defaultLabel
                    : (filter.value ?? defaultLabel);
            return `${ratingPrefix}: ${ratingValue}`;
        }

        return defaultLabel;
    };

    return (
        <div className="flex flex-wrap items-center gap-2">
            {activeFilters.map((filter, index) => (
                <button
                    type="button"
                    key={`active-filter-${filter.group ?? "filter"}-${index}`}
                    onClick={() => handleRemove(filter)}
                    className="inline-flex items-center gap-2 rounded-[50px] bg-gray-50 px-4 py-2 text-sm tracking-wide text-gray-600 hover:bg-[#FFF1F0] hover:text-[#A8071A]"
                >
                    <span
                        className="h-6 w-6 bg-current transition-colors"
                        style={{
                            maskImage: `url(${CloseIcon})`,
                            WebkitMaskImage: `url(${CloseIcon})`,
                            maskRepeat: "no-repeat",
                            WebkitMaskRepeat: "no-repeat",
                            maskSize: "contain",
                            WebkitMaskSize: "contain",
                            maskPosition: "center",
                            WebkitMaskPosition: "center",
                        }}
                        aria-hidden="true"
                    />
                    {formatFilterLabel(filter)}
                </button>
            ))}
            {hasActiveFilters && (
                <button
                    type="button"
                    onClick={() => {
                        clearAll();
                        applyFilters();
                    }}
                    className="rounded-full border border-[#DB1A21] bg-transparent px-4 py-[6px] text-sm font-medium uppercase tracking-wide text-rose-600 transition hover:border-rose-600 hover:text-rose-700"
                >
                    {t("catalog.activeFilters.clearAll", "Clear all")}
                </button>
            )}
        </div>
    );
};

export default ActiveFilters;
