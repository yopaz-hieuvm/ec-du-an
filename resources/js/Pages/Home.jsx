import { Head } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import BrandShowcase from "@/Components/BrandShowcase";
import HeroCarousel from "@/Components/HeroCarousel";
import ServiceHighlights from "@/Components/ServiceHighlights";
import TopCategories from "@/Components/TopCategories";
import FeaturedProducts from "@/Components/FeaturedProducts";
import DealsShowcaseSection from "@/Components/DealsShowcaseSection";
import OrderTrackingBanner from "@/Components/OrderTrackingBanner";
import FeatureBannerPair from "@/Components/FeatureBannerPair";
import banner01 from "@/images/banner01.png";
import banner02 from "@/images/banner02.png";
import FlashSaleSection from "@/Components/FlashSaleSection";
import SectionReveal from "@/Components/SectionReveal";
import TestimonialList from "@/Components/TestimonialList";
import LatestNewsSection from "@/Components/LatestNewsSection";
import { useI18n } from "@/Contexts/I18nContext";

const dealsBannerConfig = {
    tagline: "Hot Sale",
    title: "Save 37% on Every Order",
    description: "Ưu đãi áp dụng cho toàn bộ đơn hàng trong tuần này.",
    cta: {
        label: "Shop now",
        href: "/products",
    },
    image: "https://placehold.co/600x600?text=Placeholder",
};

const featureBanners = [
    {
        image: banner01,
        alt: "Black Friday frenzy - up to 80% off everything",
        href: "/products",
    },
    {
        image: banner02,
        alt: "Merry Christmas gifts for her",
        href: "/products",
    },
];

export default function Home({
    auth,
    meta,
    heroBanner = null,
    topCategories = [],
    featuredProducts = [],
    hotDealProducts = [],
    bestSellerProducts = [],
    topRatedProducts = [],
    flashSaleCampaign = null,
    flashSaleProducts = [],
    testimonials = [],
    brands = [],
    latestNews = [],
}) {
    const { t } = useI18n();
    const pageTitle = meta?.title ?? "Metmall";
    const pageDescription =
        meta?.description ??
        "Khám phá những sản phẩm công nghệ và phong cách sống mới nhất tại Metmall.";
    const pageImage = meta?.image ?? "https://placehold.co/600x600?text=Placeholder";
    const categoryItems = Array.isArray(topCategories) ? topCategories : [];
    const dealColumns = [
        { id: "hot-deals", title: t("home.hotDeals", "Hot Deals"), products: hotDealProducts },
        {
            id: "best-seller",
            title: t("home.bestSeller", "Best Seller"),
            products: bestSellerProducts,
        },
        { id: "top-rated", title: t("home.topRated", "Top Rated"), products: topRatedProducts },
    ];

    const localizedDealsBanner = {
        ...dealsBannerConfig,
        cta: {
            ...dealsBannerConfig.cta,
            label: t("home.shopNow", "Shop now"),
        },
    };
    const testimonialItems = Array.isArray(testimonials) ? testimonials : [];

    // const sharedDealDeadline = useMemo(() => {
    //     const endOfToday = new Date();
    //     endOfToday.setHours(23, 59, 59, 999);
    //     return endOfToday;
    // }, []);

    return (
        <>
            <Head title={pageTitle}>
                <meta name="description" content={pageDescription} />
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={pageDescription} />
                <meta property="og:image" content={pageImage} />
                <meta property="og:type" content="website" />
                <meta
                    property="og:url"
                    content={typeof window !== "undefined" ? window.location.href : ""}
                />
                <meta name="twitter:card" content="summary_large_image" />
                <meta name="twitter:title" content={pageTitle} />
                <meta name="twitter:description" content={pageDescription} />
                <meta name="twitter:image" content={pageImage} />
            </Head>
            <StorefrontLayout
                hideBreadcrumbs
                headerProps={{ user: auth?.user }}
                wrapperClassName="text-gray-800"
                showMobileFooterNav
                showFooterSectionsOnMobile
            >
                <main className="pb-5 lg:pb-20 space-y-10">
                    <HeroCarousel banner={heroBanner} />

                    <SectionReveal>
                        <ServiceHighlights />
                    </SectionReveal>

                    <SectionReveal>
                        <TopCategories categories={categoryItems} />
                    </SectionReveal>

                    <SectionReveal>
                        <FeaturedProducts products={featuredProducts} className="px-4 sm:px-6" />
                    </SectionReveal>

                    <FlashSaleSection
                        flashSaleCampaign={flashSaleCampaign}
                        products={flashSaleProducts}
                    />

                    <SectionReveal>
                        <FeatureBannerPair items={featureBanners} />
                    </SectionReveal>

                    <SectionReveal>
                        <DealsShowcaseSection columns={dealColumns} banner={localizedDealsBanner} />
                    </SectionReveal>

                    <SectionReveal>
                        <BrandShowcase brands={brands} />
                    </SectionReveal>

                    <SectionReveal>
                        <TestimonialList testimonials={testimonialItems} />
                    </SectionReveal>

                    <SectionReveal>
                        <LatestNewsSection posts={latestNews} />
                    </SectionReveal>

                    <SectionReveal>
                        <OrderTrackingBanner />
                    </SectionReveal>
                </main>
            </StorefrontLayout>
        </>
    );
}
