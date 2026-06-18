import { useMemo } from "react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import CatalogMeta from "./Catalog/CatalogMeta";
import BestDealBanner from "@/assets/images/banner-best-deals.png";
import { useI18n } from "@/Contexts/I18nContext";
import FlashSaleCountdown from "@/Components/FlashSaleCountdown";
import ProductsGrid from "./Catalog/ProductsGrid";

const buildEndOfDay = () => {
    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);
    return endOfToday;
};

export default function BestDealsPage({ auth, products, meta }) {
    const { t } = useI18n();
    const bestDealsLabel = t("featuredProducts.bestDeals", "BEST DEALS");
    const specialProductsTitle = t("featuredProducts.specialProducts", "Special Products Deal");
    const specialProductsSubtitle = t("featuredProducts.specialProductsSubtitle", "of the Day");

    const pageTitle = meta?.title;
    const breadcrumbLabel = pageTitle ?? t("featuredProducts.bestDeals", "Best Deals");
    const pageDescription =
        meta?.description ?? `${specialProductsTitle} ${specialProductsSubtitle}`;
    const pageImage = meta?.image ?? "https://placehold.co/600x600?text=Best+Deals";

    const deadline = useMemo(() => buildEndOfDay(), []);

    return (
        <>
            <CatalogMeta title={pageTitle} description={pageDescription} image={pageImage} />

            <StorefrontLayout
                headerProps={{ user: auth?.user }}
                hideBreadcrumbs
                breadcrumbs={[
                    { label: t("breadcrumbs.home", "Home"), href: "/" },
                    { label: breadcrumbLabel },
                ]}
            >
                <picture>
                    <source media="(max-width: 767px)" srcSet={BestDealBanner} />
                    <img src={BestDealBanner} alt={bestDealsLabel} className="w-full" />
                </picture>
                <main className="mx-auto max-w-[1320px] space-y-10 py-10 px-4">
                    <section className="text-center space-y-3 lg:space-y-7">
                        <div className="lg:space-y-3">
                            <p className="text-sm lg:text-base font-medium uppercase tracking-[0.4em] text-primary">
                                {bestDealsLabel}
                            </p>
                            <h1 className="text-[24px] lg:text-[40px] font-semibold text-[#1A1A1A] sm:text-3xl">
                                {specialProductsTitle}
                                <br />
                                {specialProductsSubtitle}
                            </h1>
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-gray-900">
                            <FlashSaleCountdown deadline={deadline} />
                        </div>
                    </section>

                    <div className="flex flex-col gap-8">
                        <ProductsGrid products={products} showPagination={false} />
                    </div>
                </main>
            </StorefrontLayout>
        </>
    );
}
