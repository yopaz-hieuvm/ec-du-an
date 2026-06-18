import star from "@/assets/icons/star.svg";
import starGray from "@/assets/icons/star-gray.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function ProductReviewsSummary({ ratingBreakdown, averageRating, ratingTotal }) {
    const { t } = useI18n();
    const heading = t("reviews.customerReviews", "Customer reviews & ratings");
    const basedOnReviews = t("reviews.basedOnReviews", {
        fallback: "Based on {{count}} reviews",
        values: { count: ratingTotal ?? 0 },
    });

    return (
        <div className="grid gap-6 lg:grid-cols-[280px_auto]">
            <div className="flex justify-center lg:justify-start">
                <div className="space-y-3 text-center lg:text-left">
                    <p className="flex w-full items-center justify-center text-[16px] font-medium text-gray-900 lg:justify-start">
                        {heading}
                    </p>
                    <div className="flex w-full items-center justify-center gap-3 lg:justify-start">
                        <div>
                            <span className="text-[24px] font-semibold text-gray-900 mr-[2px]">
                                {averageRating.toFixed(1)}
                            </span>
                            <span className="text-[12px] text-gray-500">/5</span>
                        </div>
                        <div className="pb-1 text-sm text-gray-500">
                            <div className="flex items-center justify-center gap-1 text-[#F7B500] lg:justify-start">
                                {(() => {
                                    const filled = Math.round(Number(averageRating) || 0);
                                    return [...Array(5)].map((_, idx) => {
                                        const isFilled = idx < filled;
                                        return (
                                            <img
                                                key={idx}
                                                src={isFilled ? star : starGray}
                                                alt={isFilled ? "star" : "star empty"}
                                                className="h-4 w-4"
                                            />
                                        );
                                    });
                                })()}
                            </div>
                        </div>
                    </div>

                    <p className="flex w-full items-center justify-center text-xs text-gray-500 lg:justify-start">
                        {basedOnReviews}
                    </p>
                </div>
            </div>

            <div className="space-y-2">
                {ratingBreakdown.map((item) => {
                    const percent = ratingTotal ? Math.round((item.count / ratingTotal) * 100) : 0;
                    return (
                        <div
                            key={item.stars}
                            className="flex items-center gap-3 text-sm text-gray-900"
                        >
                            <span className="w-8 flex items-center justify-center gap-[3px]">
                                {item.stars}
                                <img src={star} alt="star" className="h-3 w-3" />
                            </span>
                            <div className="relative h-[6px] flex-1 rounded-full bg-gray-100">
                                <div
                                    className="absolute inset-y-0 left-0 rounded-full bg-[#FFD033]"
                                    style={{ width: `${percent}%` }}
                                />
                            </div>
                            <span className="w-[25px] text-center text-xs text-gray-900">
                                {item.count}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
