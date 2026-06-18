import { useCallback, useMemo } from "react";
import { router } from "@inertiajs/react";

const DEFAULT_RATING_FILTER = "all";

const buildReviewFilters = () => [
    { label: "All", value: "all", icon: "★" },
    { label: "5", value: "5", icon: "★" },
    { label: "4", value: "4", icon: "★" },
    { label: "3", value: "3", icon: "★" },
    { label: "2", value: "2", icon: "★" },
    { label: "1", value: "1", icon: "★" },
];

const resolveReviewUrl = (product) => {
    if (!product?.id || !product?.slug) {
        return null;
    }

    if (typeof route === "function") {
        try {
            return route("product.show", {
                slug: product.slug,
                id: product.id,
            });
        } catch {
            return `/products/${product.slug}/${product.id}`;
        }
    }

    return `/products/${product.slug}/${product.id}`;
};

const buildQueryObject = (params) => Object.fromEntries(params.entries());

export default function useProductReviews({
    isReviewsActive,
    product,
    reviews,
    reviewSummary,
    reviewFilters: reviewFilterState,
}) {
    const reviewFilterOptions = useMemo(buildReviewFilters, []);
    const activeReviewFilter = reviewFilterState?.rating ?? DEFAULT_RATING_FILTER;
    const withPictureOnly = Boolean(reviewFilterState?.with_picture);
    const withPictureCount = Number(reviewSummary?.with_picture_count ?? 0);

    const paginatedReviews = useMemo(() => reviews?.data ?? [], [reviews]);
    const reviewPaginationLinks = useMemo(
        () => reviews?.meta?.links ?? reviews?.links ?? [],
        [reviews]
    );
    const reviewPaginationMeta = useMemo(() => reviews?.meta ?? reviews ?? {}, [reviews]);
    const ratingBreakdown = useMemo(() => {
        if (Array.isArray(reviewSummary?.rating_breakdown)) {
            return reviewSummary.rating_breakdown;
        }
        return [
            { stars: 5, count: 0 },
            { stars: 4, count: 0 },
            { stars: 3, count: 0 },
            { stars: 2, count: 0 },
            { stars: 1, count: 0 },
        ];
    }, [reviewSummary]);
    const ratingTotal = Number(reviewSummary?.rating_total ?? 0);
    const averageRating = Number(reviewSummary?.average_rating ?? 0);
    const noReviewsFound = paginatedReviews.length === 0;

    const reviewUrl = useMemo(() => resolveReviewUrl(product), [product]);

    const updateReviewQuery = useCallback(
        ({ rating, withPicture }) => {
            if (!reviewUrl || typeof window === "undefined") {
                return;
            }

            const params = new URLSearchParams(window.location.search);

            params.set("tab", "reviews");

            if (rating && rating !== DEFAULT_RATING_FILTER) {
                params.set("review_rating", rating);
            } else {
                params.delete("review_rating");
            }

            if (withPicture) {
                params.set("review_with_picture", "1");
            } else {
                params.delete("review_with_picture");
            }

            params.delete("page");

            router.get(reviewUrl, buildQueryObject(params), {
                preserveScroll: true,
                preserveState: true,
                replace: true,
            });
        },
        [reviewUrl]
    );

    const handleReviewFilterChange = useCallback(
        (nextFilter) => {
            if (!isReviewsActive) {
                return;
            }
            updateReviewQuery({ rating: nextFilter, withPicture: withPictureOnly });
        },
        [isReviewsActive, updateReviewQuery, withPictureOnly]
    );

    const handleWithPictureChange = useCallback(
        (nextValue) => {
            if (!isReviewsActive) {
                return;
            }
            updateReviewQuery({ rating: activeReviewFilter, withPicture: nextValue });
        },
        [isReviewsActive, updateReviewQuery, activeReviewFilter]
    );

    return {
        activeReviewFilter,
        noReviewsFound,
        paginatedReviews,
        ratingBreakdown,
        ratingTotal,
        reviewFilters: reviewFilterOptions,
        reviewPaginationLinks,
        reviewPaginationMeta,
        setActiveReviewFilter: handleReviewFilterChange,
        withPictureOnly,
        withPictureCount,
        setWithPictureOnly: handleWithPictureChange,
        averageRating,
    };
}
