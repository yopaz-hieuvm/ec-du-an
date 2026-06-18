import ProductDetailTabs from "./ProductDetail/ProductDetailTabs";
import ProductDescription from "./ProductDetail/ProductDescription";
import ProductSpecificationTab from "./ProductDetail/ProductSpecification";
import ProductReviews from "./ProductDetail/ProductReviews";
import useProductDetailTabs from "@/hooks/useProductDetailTabs";
import useProductDescription from "@/hooks/useProductDescription";
import useProductReviews from "@/hooks/useProductReviews";

export default function ProductDetailContent({
    product,
    initialTab,
    showDetailTabs = true,
    reviews,
    reviewSummary,
    reviewFilters,
}) {
    const hasSpecs = Array.isArray(product?.specs) && product?.specs.length > 0;
    const { detailTabs, activeTab, setActiveTab } = useProductDetailTabs(initialTab, hasSpecs);
    const descriptionState = useProductDescription(product, activeTab);
    const reviewsState = useProductReviews({
        isReviewsActive: activeTab === "reviews",
        product,
        reviews,
        reviewSummary,
        reviewFilters,
    });

    return (
        <div>
            {showDetailTabs ? (
                <section className="mt-8">
                    <div>
                        <ProductDetailTabs
                            tabs={detailTabs}
                            activeTab={activeTab}
                            onChange={setActiveTab}
                        />

                        <div className="mt-5 space-y-5 px-4 text-[15px] leading-[22px] text-gray-700 lg:mt-[50px] lg:space-y-4 lg:px-0 lg:text-sm lg:leading-relaxed lg:text-gray-600">
                            {activeTab === "description" ? (
                                <ProductDescription product={product} {...descriptionState} />
                            ) : null}

                            {activeTab === "specification" ? (
                                <ProductSpecificationTab specs={product?.specs} />
                            ) : null}

                            {activeTab === "reviews" ? (
                                <ProductReviews
                                    productName={product?.name}
                                    heroImage={product?.heroImage}
                                    {...reviewsState}
                                />
                            ) : null}
                        </div>
                    </div>
                </section>
            ) : null}
        </div>
    );
}
