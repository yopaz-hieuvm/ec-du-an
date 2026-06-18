import StorefrontLayout from "@/Layouts/StorefrontLayout";
import ProductsGrid from "./Catalog/ProductsGrid";
import CatalogMeta from "./Catalog/CatalogMeta";
import { useI18n } from "@/Contexts/I18nContext";

export default function Featured({ auth, products, meta }) {
    const { t } = useI18n();
    const breadcrumbTitle = t("featuredProducts.title", "Featured Products");
    const pageTitle = meta?.title ?? breadcrumbTitle;
    const pageDescription =
        meta?.description ??
        t(
            "featuredProducts.description",
            "Explore a curated list of featured tech and lifestyle products from Metmall."
        );
    const pageImage = meta?.image ?? "https://placehold.co/600x600?text=Featured+Products";

    const breadcrumbs = [
        { label: t("navigation.home", "Home"), href: "/" },
        { label: breadcrumbTitle },
    ];

    return (
        <>
            <CatalogMeta title={pageTitle} description={pageDescription} image={pageImage} />

            <StorefrontLayout
                title={breadcrumbTitle}
                breadcrumbs={breadcrumbs}
                headerProps={{ user: auth?.user }}
            >
                <main className="mx-auto max-w-[1320px] py-10 px-4">
                    <div className="flex flex-col gap-8">
                        <ProductsGrid products={products} />
                    </div>
                </main>
            </StorefrontLayout>
        </>
    );
}
