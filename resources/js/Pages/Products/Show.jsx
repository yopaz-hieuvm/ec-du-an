import { useMemo } from "react";
import { Head } from "@inertiajs/react";
import FeaturedProducts from "@/Components/FeaturedProducts";
import ProductDetailContent from "@/Components/ProductDetailContent";
import ProductPrimarySection from "@/Components/Products/Show/ProductPrimarySection";
import ProductSellerSection from "@/Components/Products/Show/ProductSellerSection";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";

export default function ProductShow({
    auth,
    product,
    relatedProducts = [],
    meta,
    breadcrumbs = [],
    reviews,
    reviewSummary,
    reviewFilters,
    initialTab,
}) {
    const { t } = useI18n();
    const pageTitle = meta?.title ?? product?.name ?? "Product detail";
    const pageDescription =
        meta?.description ??
        product?.description ??
        "Khám phá chi tiết sản phẩm tại Metmall với thông số kỹ thuật, mô tả ưu điểm và gợi ý mua hàng liên quan.";

    const resolvedBreadcrumbs = Array.isArray(breadcrumbs) ? breadcrumbs : [];
    const isReactNativeWebView = useMemo(
        () => typeof window !== "undefined" && !!window.ReactNativeWebView,
        []
    );

    return (
        <>
            <Head title={pageTitle}>
                <meta name="description" content={pageDescription} />
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={pageDescription} />
                <meta property="og:image" content={product?.image} />
                <meta property="og:type" content="product" />
            </Head>

            <StorefrontLayout
                breadcrumbs={resolvedBreadcrumbs}
                headerProps={{ user: auth?.user }}
                wrapperClassName="text-gray-800"
                footerClassName="pb-20 lg:pb-16"
                footerNewsletterClassName={`${isReactNativeWebView ? "pb-[100px]" : ""}`}
            >
                <main className="mx-auto max-w-[1320px] pb-[22px] pt-2 lg:pt-10 bg-white">
                    <ProductPrimarySection product={product} />
                    <ProductSellerSection seller={product?.seller} />
                    <ProductDetailContent
                        product={product}
                        reviews={reviews}
                        reviewSummary={reviewSummary}
                        reviewFilters={reviewFilters}
                        initialTab={initialTab}
                    />

                    <FeaturedProducts
                        products={relatedProducts}
                        title={t("productDetail.relatedProducts", "Related Products")}
                        sectionClassName="mt-14"
                        className="px-4 sm:px-0"
                        showViewAll={false}
                        alignCenter
                        maxItems={5}
                    />
                </main>
            </StorefrontLayout>
        </>
    );
}
