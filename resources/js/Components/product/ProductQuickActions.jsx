import compareIcon from "@/assets/icons/compare.svg";
import heartIcon from "@/assets/icons/heart.svg";
import QuickViewButton from "./QuickViewButton";

const baseButtonClasses =
    "flex items-center justify-center rounded-full shadow-[0_4px_12px_rgba(15,23,42,0.18)] transition";

export default function ProductQuickActions({
    className = "",
    onShare,
    onQuickView,
    onWishlist,
    tooltipLabel = "Quick View",
    tooltipId = "quickview-tip",
}) {
    return (
        <div
            className={`pointer-events-none absolute inset-0 hidden flex-col items-end justify-start gap-2 p-2 opacity-0 transition duration-300 group-hover:opacity-100 group-hover:pointer-events-auto sm:flex sm:gap-3 sm:p-3 ${className}`}
        >
            <button
                type="button"
                aria-label="Share product"
                onClick={onShare}
                className={`${baseButtonClasses} h-9 w-9 bg-white hover:bg-white/90 sm:h-10 sm:w-10`}
            >
                <img src={compareIcon} alt="compare" className="h-5 w-5" />
            </button>

            <QuickViewButton
                tooltipId={tooltipId}
                tooltipLabel={tooltipLabel}
                onClick={onQuickView}
            />

            <button
                type="button"
                aria-label="Add to wishlist"
                onClick={onWishlist}
                className={`${baseButtonClasses} h-9 w-9 bg-white hover:bg-white/90 sm:h-10 sm:w-10`}
            >
                <img src={heartIcon} alt="heart" className="h-5 w-5" />
            </button>
        </div>
    );
}
