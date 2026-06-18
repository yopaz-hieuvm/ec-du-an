import ProductReviewsSummary from "./Reviews/ProductReviewsSummary";
import ProductReviewFilters from "./Reviews/ProductReviewFilters";
import ProductReviewList from "./Reviews/ProductReviewList";
import ProductReviewHero from "./Reviews/ProductReviewHero";
import Pagination from "@/Components/ui/Pagination";

export default function ProductReviews({
    heroImage,
    productName,
    reviewFilters,
    activeReviewFilter,
    setActiveReviewFilter,
    withPictureOnly,
    withPictureCount,
    setWithPictureOnly,
    paginatedReviews,
    ratingBreakdown,
    ratingTotal,
    reviewPaginationLinks,
    reviewPaginationMeta,
    noReviewsFound,
    averageRating,
}) {
    return (
        <div className="space-y-6 bg-white max-w-[772px] mx-auto px-4 lg:px-0">
            <ProductReviewsSummary
                ratingBreakdown={ratingBreakdown}
                ratingTotal={ratingTotal}
                averageRating={averageRating}
            />

            <ProductReviewFilters
                reviewFilters={reviewFilters}
                activeReviewFilter={activeReviewFilter}
                setActiveReviewFilter={setActiveReviewFilter}
                withPictureOnly={withPictureOnly}
                withPictureCount={withPictureCount}
                setWithPictureOnly={setWithPictureOnly}
            />

            <ProductReviewList
                paginatedReviews={paginatedReviews}
                noReviewsFound={noReviewsFound}
            />

            {noReviewsFound ? null : (
                <Pagination
                    links={reviewPaginationLinks}
                    meta={reviewPaginationMeta}
                    scrollToTop={false}
                    ariaLabel="Customer feedback pagination"
                />
            )}

            <ProductReviewHero heroImage={heroImage} productName={productName} />
        </div>
    );
}
