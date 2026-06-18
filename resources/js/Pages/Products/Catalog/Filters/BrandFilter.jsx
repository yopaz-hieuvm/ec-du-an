import { useCallback, useMemo } from "react";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import { useI18n } from "@/Contexts/I18nContext";

const BrandFilter = ({ group, autoApply = true }) => {
    const { t } = useI18n();
    const brandOptions = useMemo(() => group?.options ?? [], [group]);
    const selectedBrands = useCatalogFiltersStore((s) => s.filters.brand ?? []);
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);

    const handleToggle = useCallback(
        (value) => {
            const numericValue = Number(value);
            if (!Number.isFinite(numericValue)) {
                return;
            }

            const hasSelected = selectedBrands.includes(numericValue);
            const nextSelection = hasSelected
                ? selectedBrands.filter((id) => id !== numericValue)
                : [...selectedBrands, numericValue];

            setFilter("brand", nextSelection);
            if (autoApply) {
                applyFilters();
            }
        },
        [autoApply, selectedBrands, setFilter, applyFilters]
    );

    if (!brandOptions.length) {
        return (
            <p className="text-sm text-gray-500">{t("catalog.noBrands", "No brands available.")}</p>
        );
    }

    return (
        <div className="flex flex-col gap-2">
            {brandOptions.map((option) => {
                const checked = selectedBrands.includes(option.value);

                return (
                    <label key={option.value} className="flex gap-3">
                        <input
                            type="checkbox"
                            className="h-5 w-5 rounded border-gray-300 text-[#DB1A21] focus:ring-rose-500"
                            checked={checked}
                            onChange={() => handleToggle(option.value)}
                        />

                        <span className="text-normal text-gray-900">
                            {option.label ?? option.value}
                        </span>
                    </label>
                );
            })}
        </div>
    );
};

export default BrandFilter;
