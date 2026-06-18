import heartRedIcon from "@/assets/icons/heart-red.svg";
import heartFilledIcon from "@/assets/icons/heart-full.svg";

export default function AddToWishlistSoftButton({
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
            className={`flex h-[46px] w-[46px] items-center justify-center rounded-full bg-[#FFF1F0] text-primary shadow-[0_4px_10px_rgba(15,23,42,0.12)] transition hover:bg-[#ffe1e3] sm:h-[52px] sm:w-[52px] ${
                isWishlisted ? "bg-[#FFF1F0]" : ""
            } ${className}`}
        >
            <img
                src={isWishlisted ? heartFilledIcon : heartRedIcon}
                alt="wishlist"
                className="h-5 w-5"
            />
        </button>
    );
}
