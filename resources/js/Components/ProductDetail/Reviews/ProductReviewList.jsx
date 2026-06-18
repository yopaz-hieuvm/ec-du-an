import like from "@/assets/icons/like.svg";
import noReviewsFoundIcon from "@/assets/icons/no-reviews-found.svg";
import likeWhite from "@/assets/icons/like-white.svg";
import playIcon from "@/assets/icons/play.svg";
import star from "@/assets/icons/star.svg";
import starGray from "@/assets/icons/star-gray.svg";
import { router, usePage } from "@inertiajs/react";
import { useMemo, useState } from "react";
import { useI18n } from "@/Contexts/I18nContext";

const resolveLoginUrl = () => {
    if (typeof route === "function") {
        try {
            return route("login");
        } catch {
            return "/login";
        }
    }

    return "/login";
};

const resolveReviewLikeUrl = (reviewId) => {
    if (!reviewId) {
        return null;
    }

    if (typeof route === "function") {
        try {
            return route("reviews.like", { review: reviewId });
        } catch {
            return `/reviews/${reviewId}/like`;
        }
    }

    return `/reviews/${reviewId}/like`;
};

export default function ProductReviewList({ paginatedReviews, noReviewsFound }) {
    const { props } = usePage();
    const authUser = props?.auth?.user ?? null;
    const loginUrl = resolveLoginUrl();
    const [activeVideoReviewId, setActiveVideoReviewId] = useState(null);
    const { t } = useI18n();

    const activeVideoUrl = useMemo(() => {
        if (!activeVideoReviewId) {
            return null;
        }
        return paginatedReviews?.find((review) => review.id === activeVideoReviewId)?.video ?? null;
    }, [activeVideoReviewId, paginatedReviews]);

    const handleLikeClick = (reviewId) => {
        const likeUrl = resolveReviewLikeUrl(reviewId);
        if (!likeUrl) {
            return;
        }

        if (!authUser) {
            router.visit(loginUrl);
            return;
        }

        router.post(
            likeUrl,
            {},
            {
                preserveScroll: true,
                preserveState: true,
            }
        );
    };

    const handleVideoToggle = (reviewId) => {
        if (!reviewId) {
            return;
        }

        setActiveVideoReviewId((current) => (current === reviewId ? null : reviewId));
    };

    if (noReviewsFound) {
        return (
            <div className="flex flex-col items-center justify-center py-[80px] text-center">
                <img
                    src={noReviewsFoundIcon}
                    alt={t("reviews.noReviewsFoundAlt", "No reviews found illustration")}
                    className="h-40 w-40 object-contain"
                />
                <p className="mt-5 text-sm text-gray-500">
                    {t("reviews.noReviewsFound", "No reviews found")}
                </p>
            </div>
        );
    }

    return (
        <div className="divide-y divide-gray-100">
            {paginatedReviews.map((review) => {
                const ratingValue = Math.max(
                    0,
                    Math.min(5, Math.round(Number(review.rating) || 0))
                );
                const reviewImages = Array.isArray(review.images) ? review.images : [];
                const hasMedia = Boolean(review.video || reviewImages.length);
                const isVideoActive = activeVideoReviewId === review.id && Boolean(activeVideoUrl);
                const avatarAlt = review.name ? `${review.name} avatar` : "Reviewer avatar";

                return (
                    <article key={review.id} className="space-y-4 py-5">
                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex h-[41px] w-[41px] items-center justify-center overflow-hidden rounded-full bg-gray-100 text-sm font-semibold text-gray-600">
                                {review.avatar ? (
                                    <img
                                        src={review.avatar}
                                        alt={avatarAlt}
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    review.initials
                                )}
                            </div>
                            <div className="flex flex-1 flex-col">
                                <div className="flex items-center gap-2 text-sm text-gray-900">
                                    <span className="font-semibold">{review.name}</span>
                                    <span className="text-gray-400">•</span>
                                    <span className="text-gray-500 text-xs">{review.timeAgo}</span>
                                </div>
                                <div className="flex items-center gap-1 text-[#F7B500]">
                                    {[...Array(5)].map((_, idx) => {
                                        const isFilled = idx < ratingValue;
                                        return (
                                            <img
                                                key={idx}
                                                src={isFilled ? star : starGray}
                                                alt={isFilled ? "star" : "star empty"}
                                                className="h-4 w-4"
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        <p className="text-sm text-gray-900">{review.text}</p>
                        {hasMedia ? (
                            <div className="flex flex-wrap gap-2">
                                {review.video ? (
                                    <button
                                        type="button"
                                        onClick={() => handleVideoToggle(review.id)}
                                        className="group relative flex h-[90px] w-[90px] items-center justify-center overflow-hidden rounded-[10px] bg-gray-100"
                                        aria-label="Play review video"
                                    >
                                        {review.videoThumbnail ? (
                                            <img
                                                src={review.videoThumbnail}
                                                alt={`${review.name} video thumbnail`}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 text-sm font-medium text-gray-600">
                                                Video
                                            </div>
                                        )}
                                        <div className="absolute inset-0 flex items-center justify-center bg-black/25 transition duration-200 group-hover:bg-black/35">
                                            <span className="flex h-8 w-8 items-center justify-center rounded-full shadow-sm">
                                                <img
                                                    src={playIcon}
                                                    alt="Play video"
                                                    className="h-6 w-6"
                                                />
                                            </span>
                                        </div>
                                    </button>
                                ) : null}
                                {reviewImages.map((img, idx) => (
                                    <img
                                        key={`${review.id}-${idx}`}
                                        src={img}
                                        alt={`${review.name} upload ${idx + 1}`}
                                        className="h-[90px] w-[90px] rounded-[6px] object-cover"
                                    />
                                ))}
                            </div>
                        ) : null}
                        {isVideoActive && activeVideoUrl ? (
                            <div className="mt-3">
                                <video
                                    key={activeVideoUrl}
                                    controls
                                    autoPlay
                                    playsInline
                                    preload="none"
                                    className="w-full max-w-[360px] sm:max-w-[480px] md:max-w-[560px] lg:max-w-[640px] aspect-video rounded-[10px] bg-black"
                                >
                                    <source
                                        src={activeVideoUrl}
                                        type={review.videoMime ?? "video/mp4"}
                                    />
                                </video>
                            </div>
                        ) : null}
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                            <button
                                type="button"
                                className="inline-flex items-center gap-1"
                                aria-pressed={Boolean(review.is_liked)}
                                onClick={() => handleLikeClick(review.id)}
                            >
                                <img
                                    src={review.is_liked ? like : likeWhite}
                                    className="w-[24px] h-[22px]"
                                />
                                <span className="text-[#666666]">{review.likes}</span>
                            </button>
                        </div>
                    </article>
                );
            })}
        </div>
    );
}
