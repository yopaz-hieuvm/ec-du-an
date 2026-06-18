import starIcon from "@/assets/icons/star.svg";

export default function TestimonialStars({ rating = 0, className = "", small = false }) {
    const normalizedRating = Number(rating) || 0;

    return (
        <div className={`flex items-center ${className}`}>
            {Array.from({ length: 5 }).map((_, index) => {
                const threshold = index + 0.5;
                const isFilled = normalizedRating >= threshold;

                return (
                    <img
                        key={`product-star-${index}`}
                        src={starIcon}
                        alt=""
                        aria-hidden="true"
                        className={`${isFilled ? "opacity-100" : "opacity-30"} ${small ? "h-3 w-3" : "w-5 h-5"}`}
                    />
                );
            })}
        </div>
    );
}
