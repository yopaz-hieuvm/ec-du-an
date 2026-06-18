import ProductCard from "@/Components/ProductCard";
import Pagination from "@/Components/ui/Pagination";
import { useI18n } from "@/Contexts/I18nContext";
import NoResultIcon from "@/assets/icons/no-result-found.svg";

const ProductsGrid = ({ products, showPagination = true }) => {
    const { t } = useI18n();
    const items = Array.isArray(products) ? products : (products?.data ?? []);
    const paginationLinks = products?.meta?.links ?? products?.links ?? [];
    const meta = products?.meta ?? products ?? {};
    const isEmpty = items.length === 0;

    if (isEmpty) {
        return (
            <div className="flex flex-col items-center justify-center py-[150px]">
                <img
                    src={NoResultIcon}
                    alt={t("catalog.noProductsFound", "No products found")}
                    className="w-32 h-32"
                />
                <p className="text-[16px] text-gray-500 text-center mt-[41px]">
                    {t(
                        "catalog.noProductsMessage",
                        "No products were found matching your selection."
                    )}
                </p>
            </div>
        );
    }

    return (
        <>
            <div className="grid gap-5 sm:gap-6 grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
                {items.map((product) => (
                    <ProductCard key={product.id} product={product} />
                ))}
            </div>

            {showPagination && paginationLinks.length > 0 && (
                <Pagination links={paginationLinks} meta={meta} />
            )}
        </>
    );
};

export default ProductsGrid;
