import starIcon from "@/assets/icons/star.svg";
import halfStarIcon from "@/assets/icons/half-star.svg";
import starGrayIcon from "@/assets/icons/star-gray.svg";

const resolveStarIcon = (ratingValue, index) => {
    const position = index + 1;

    if (ratingValue >= position) {
        return starIcon;
    }

    if (ratingValue >= position - 0.5) {
        return halfStarIcon;
    }

    return starGrayIcon;
};

export default function ProductStars({ rating = 0, className = "", size = "md" }) {
    const normalizedRating = Number(rating) || 0;
    const sizeClass = size === "sm" ? "h-3 w-3" : "h-4 w-4";

    return (
        <div className={`flex items-center ${className}`}>
            {Array.from({ length: 5 }).map((_, index) => {
                const icon = resolveStarIcon(normalizedRating, index);

                return (
                    <img
                        key={`product-star-${index}`}
                        src={icon}
                        alt=""
                        aria-hidden="true"
                        className={sizeClass}
                    />
                );
            })}
        </div>
    );
}
