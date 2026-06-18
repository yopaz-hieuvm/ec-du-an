import ProductStars from "@/Components/Products/Show/ProductStars";
import { useI18n } from "@/Contexts/I18nContext";
import { isItemOutOfStock, resolveStockCount } from "@/utils/cartAvailability";

export default function ProductInfoHeader({ product }) {
    const brandLabel = product?.brand ?? null;
    const ratingValue = Number(product?.rate ?? 0);
    const ratingDisplay = ratingValue ? ratingValue.toFixed(1).replace(/\.0$/, "") : "0";
    const formattedReviews = new Intl.NumberFormat("en-US").format(Number(product?.reviews ?? 0));
    const formattedSold = new Intl.NumberFormat("de-DE").format(Number(product?.sold ?? 0));
    const stockCount = resolveStockCount(product) ?? 0;
    const isInStock = stockCount > 0 && !isItemOutOfStock(product);

    const { t } = useI18n();
    const brandText = t("productDetail.brand", "Brand:");
    const soldText = t("productDetail.sold", "Sold:");
    const inStockText = t("productDetail.stock.inStock", "In Stock");
    const outOfStockText = t("productDetail.stock.outOfStock", "Out of Stock");
    const reviewsLabel = t("productDetail.reviewsLabel", {
        fallback: "({{count}} reviews)",
        values: { count: formattedReviews },
    });
    return (
        <>
            {brandLabel && (
                <div className="w-full text-[13px] leading-5 text-gray-600 md:h-[20px] md:w-[312px] md:text-[14px] md:leading-[20px]">
                    {brandText} <span className="text-gray-900 font-semibold">{brandLabel}</span>
                </div>
            )}
            <div className="font-semibold text-[24px] leading-[130%] text-[#1A1A1A] md:text-[32px] md:leading-[140%]">
                {product?.name}
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[#5F6C72]">
                <div className="flex items-center gap-2">
                    <div className="flex items-center" aria-hidden="true">
                        <ProductStars rating={ratingValue} />
                    </div>
                    <span className="font-semibold text-gray-900">{ratingDisplay}</span>
                    <span className="text-gray-600">{reviewsLabel}</span>
                </div>
                <span className="text-gray-300" aria-hidden="true">
                    •
                </span>
                <div>
                    <span className="font-[Poppins] font-medium text-[14px] leading-[1.5] text-[#333333]">
                        {" "}
                        {soldText}{" "}
                    </span>{" "}
                    <span className="font-[Poppins] font-normal text-[14px] leading-[1.5] text-[#666666]">
                        {formattedSold}
                    </span>
                </div>

                <span
                    className={`mt-[-3px] rounded px-2 py-1 text-sm font-normal ${
                        isInStock ? "bg-[#F6FFED] text-[#389E0D]" : "bg-[#FFF1F0] text-primary"
                    }`}
                >
                    {isInStock ? inStockText : outOfStockText}
                </span>
            </div>
        </>
    );
}
