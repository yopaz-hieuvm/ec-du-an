import { router } from "@inertiajs/react";
import { useCartModal } from "@/Contexts/CartModalContext";
import { useI18n } from "@/Contexts/I18nContext";
import SaleProgressBar from "./product/SaleProgressBar";
import ProductCard from "./ProductCard";

export default function FlashSaleProductCard({ product }) {
    const { addItem } = useCartModal();
    const { t } = useI18n();
    const buyNowLabel = t("flashSale.buyNow", "Buy Now");

    const handleBuyNow = (event) => {
        event.preventDefault();
        event.stopPropagation();
        addItem(product, { quantity: 1, openCartOnAdd: false });
        const checkoutUrl = typeof route === "function" ? route("checkout.index") : "/checkout";
        router.visit(checkoutUrl);
    };

    return (
        <ProductCard
            product={product}
            className="rounded-[10px]"
            renderFooter={() => (
                <>
                    <SaleProgressBar product={product} />
                    <button
                        type="button"
                        onClick={handleBuyNow}
                        className="mt-4 inline-flex w-full items-center justify-center rounded-full bg-[#FFF1F0] px-6 py-2 text-sm font-semibold text-primary transition hover:bg-secondary hover:text-white"
                    >
                        {buyNowLabel}
                    </button>
                </>
            )}
        />
    );
}
