import heartIcon from "@/assets/icons/heart.svg";
import heartFilledIcon from "@/assets/icons/heart-full.svg";

export default function AddToWishlistButton({
    isWishlisted = false,
    onToggle,
    className = "",
    ...buttonProps
}) {
    const handleClick = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (typeof onToggle === "function") {
            onToggle();
        }
    };

    return (
        <button
            type="button"
            {...buttonProps}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            onClick={handleClick}
            className={`flex h-9 w-9 items-center justify-center rounded-full border border-white shadow-[0_4px_12px_rgba(15,23,42,0.18)] transition hover:bg-[#F6C6C8] sm:h-10 sm:w-10 ${
                isWishlisted ? "bg-[#FFF1F0] text-primary" : "bg-white"
            } ${className}`}
        >
            <img
                src={isWishlisted ? heartFilledIcon : heartIcon}
                alt="wishlist"
                className="h-5 w-5"
            />
        </button>
    );
}
