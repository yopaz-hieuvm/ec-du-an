import { useCallback, useMemo } from "react";
import { useI18n } from "@/Contexts/I18nContext";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";

const normalizeValue = (value) =>
    value === null || value === undefined || Number.isNaN(Number(value)) ? null : Number(value);

const formatLabel = (option) => option?.label ?? "-";

const PriceFilter = ({ group, autoApply = true }) => {
    const { t } = useI18n();
    const labelOverrides = useMemo(
        () => ({
            Under: t("catalog.filters.under", "Under"),
            Over: t("catalog.filters.over", "Over"),
            Brand: t("catalog.filters.brand", "Brand"),
        }),
        [t]
    );
    const priceOptions = useMemo(() => group?.options ?? [], [group]);
    const minSelected = useCatalogFiltersStore((s) => s.filters.min_price);
    const maxSelected = useCatalogFiltersStore((s) => s.filters.max_price);
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);

    const isActiveOption = useCallback(
        (option) => {
            const leftMin = normalizeValue(option?.min);
            const leftMax = normalizeValue(option?.max);
            const rightMin = normalizeValue(minSelected);
            const rightMax = normalizeValue(maxSelected);

            return leftMin == rightMin && leftMax == rightMax;
        },
        [minSelected, maxSelected]
    );

    const handleSelectOption = useCallback(
        (option) => {
            const isActive = isActiveOption(option);

            setFilter("min_price", isActive ? null : normalizeValue(option?.min));
            setFilter("max_price", isActive ? null : normalizeValue(option?.max));

            if (autoApply) {
                applyFilters();
            }
        },
        [autoApply, isActiveOption, setFilter, applyFilters]
    );

    if (!priceOptions.length) {
        return (
            <p className="text-sm text-gray-500">
                {t("catalog.noPriceFilters", "No price filters available.")}
            </p>
        );
    }

    return (
        <div className="flex flex-wrap gap-2">
            {priceOptions.map((option, index) => {
                const isActive = isActiveOption(option);
                const label = labelOverrides[option?.label] ?? formatLabel(option);

                return (
                    <button
                        key={`price-option-${index}`}
                        type="button"
                        onClick={() => handleSelectOption(option)}
                        className={[
                            "flex items-center justify-between rounded-[30px] px-4 py-[6px] lg:py-2 text-left text-sm transition",
                            isActive
                                ? "bg-[#DB1A21] text-white"
                                : "bg-gray-50 text-gray-900 hover:bg-[#DB1A21] hover:text-white",
                        ].join(" ")}
                        aria-pressed={isActive}
                    >
                        <span>{label}</span>
                    </button>
                );
            })}
        </div>
    );
};

export default PriceFilter;
