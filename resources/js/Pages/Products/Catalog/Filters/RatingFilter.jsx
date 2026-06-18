import { useCallback, useMemo } from "react";
import { useI18n } from "@/Contexts/I18nContext";
import Rating from "@/assets/icons/rating.svg";
import NoRating from "@/assets/icons/no-rating.svg";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";

const StarIcon = ({ filled, filledLabel, emptyLabel }) =>
    filled ? (
        <img src={Rating} alt={filledLabel} className="w-4 h-4" />
    ) : (
        <img src={NoRating} alt={emptyLabel} className="w-4 h-4" />
    );

const RatingFilter = ({ group, autoApply = true }) => {
    const { t } = useI18n();
    const ratingOptions = useMemo(() => group?.options ?? [], [group]);
    const selectedRating = useCatalogFiltersStore((s) => s.filters.rating);
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);
    const handleSelect = useCallback(
        (value) => {
            const numericValue = Number(value);
            if (!Number.isFinite(numericValue)) {
                return;
            }

            const nextValue = selectedRating === numericValue ? null : numericValue;
            setFilter("rating", nextValue);
            if (autoApply) {
                applyFilters();
            }
        },
        [autoApply, selectedRating, setFilter, applyFilters]
    );

    return (
        <div className="space-y-3">
            {ratingOptions.map((rating) => {
                const isSelected = selectedRating === Number(rating.value);
                return (
                    <label
                        key={rating.value}
                        className={`flex items-center gap-3 text-sm ${
                            isSelected ? "text-primary" : "text-gray-600"
                        }`}
                    >
                        <input
                            type="radio"
                            name="rating-filter"
                            checked={isSelected}
                            onChange={() => handleSelect(rating.value)}
                            className="sr-only"
                        />
                        <span
                            className={`relative inline-flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                isSelected ? "border-[#DB1A21]" : "border-gray-300"
                            }`}
                        >
                            <span
                                className={`h-2.5 w-2.5 rounded-full transition ${
                                    isSelected ? "bg-[#DB1A21]" : "bg-transparent"
                                }`}
                            />
                        </span>
                        <span className="flex items-center gap-1.5">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <StarIcon
                                    key={`${rating.value}-${index}`}
                                    filled={index < Number(rating.value)}
                                    filledLabel={t("catalog.rating.filled", "Filled Star")}
                                    emptyLabel={t("catalog.rating.empty", "Empty Star")}
                                />
                            ))}
                        </span>
                        <span className="ml-1 text-sm text-gray-900">{rating.value}</span>
                    </label>
                );
            })}
        </div>
    );
};

export default RatingFilter;

export const deriveInitialRatingSelection = (ratingGroup = {}) => {
    const selected = ratingGroup?.selected;
    if (Number.isFinite(Number(selected))) {
        return Number(selected);
    }

    const active = (ratingGroup?.options ?? []).find((option) => option?.active);
    return Number.isFinite(Number(active?.value)) ? Number(active.value) : null;
};
