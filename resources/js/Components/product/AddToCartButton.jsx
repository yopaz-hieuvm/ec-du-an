import cartPlus from "@/assets/icons/cart-plus.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function AddToCartButton({ label, className = "", onClick }) {
    const { t } = useI18n();
    const resolvedLabel = label ?? t("product.addToCart", { fallback: "Add To Cart" });

    return (
        <button
            type="button"
            onClick={onClick}
            className={`hidden h-[40px] w-full items-center justify-center gap-2 bg-black px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#4E090B] sm:z-30 sm:flex sm:opacity-0 sm:group-hover:opacity-100 sm:pointer-events-auto ${className}`}
        >
            <span>
                <img src={cartPlus} alt="cart plus" className="ml-[10px] inline-block" />
            </span>
            {resolvedLabel}
        </button>
    );
}
