import starWhite from "@/assets/icons/star-white.svg";
import starNoBg from "@/assets/icons/star-no-bg.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function ProductReviewFilters({
    reviewFilters,
    activeReviewFilter,
    setActiveReviewFilter,
    withPictureOnly,
    withPictureCount,
    setWithPictureOnly,
}) {
    const { t } = useI18n();

    if (!reviewFilters.length) {
        return null;
    }

    const filterLabel = t("reviews.filterBy", "Filter by:");
    const withPictureLabel = t("reviews.withPictureWithCount", {
        fallback: "With picture ({{count}})",
        values: { count: withPictureCount ?? 0 },
    });

    return (
        <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-gray-500">{filterLabel}</span>
            <div className="flex flex-wrap gap-2 sm:gap-3">
                {reviewFilters.map((filter) => {
                    const isActive = activeReviewFilter === filter.value;
                    return (
                        <button
                            key={filter.value}
                            type="button"
                            onClick={() => setActiveReviewFilter(filter.value)}
                            className={`inline-flex items-center gap-1 rounded-[5px] border px-3 py-[5px] transition sm:px-4 ${
                                isActive
                                    ? "border-[#D81F26] bg-[#D81F26] text-white"
                                    : "border-gray-200 text-gray-600 hover:border-gray-300"
                            }`}
                        >
                            {filter.label}
                            {isActive ? (
                                <img src={starWhite} className="flex items-center mb-[1px]" />
                            ) : (
                                <img src={starNoBg} className="flex items-center mb-[1px]" />
                            )}
                        </button>
                    );
                })}
            </div>
            <label className="flex w-full items-center gap-2 text-gray-900 sm:ml-auto sm:w-auto">
                <input
                    type="checkbox"
                    checked={withPictureOnly}
                    onChange={(event) => setWithPictureOnly(event.target.checked)}
                    className="h-4 w-4 rounded border-gray-300 text-[#D81F26] focus:ring-[#D81F26]"
                />
                <span>{withPictureLabel}</span>
            </label>
        </div>
    );
}
