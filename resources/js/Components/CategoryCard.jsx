import { forwardRef } from "react";
import { Link } from "@inertiajs/react";

const PLACEHOLDER_IMAGE = "https://placehold.co/190x130";

const CategoryCard = forwardRef(({ category }, ref) => {
    const imageUrl = category.image ?? PLACEHOLDER_IMAGE;
    const name = category.name ?? category.localized_name ?? "Category";
    const targetUrl = category.url ?? "#";

    return (
        <Link
            ref={ref}
            href={targetUrl}
            className={`group flex h-[144px] w-[136px] flex-none flex-col items-center justify-center gap-4 rounded-[10px] bg-white px-0 pt-4 pb-6 text-center shadow-[1px_4px_14px_0px_rgba(0,0,0,0.1)] hover:shadow-[0px_0px_12px_rgba(219,26,33,0.32)] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 md:h-[213px] md:w-[200px]`}
        >
            <div className="relative flex h-[88px] w-[120px] flex-none items-center justify-center overflow-hidden rounded-lg md:h-[130px] md:w-[190px]">
                <img
                    src={imageUrl}
                    alt={name}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105 group-focus-visible:scale-105"
                />
            </div>
            <p className="flex min-h-[24px] w-full flex-none items-center justify-center px-[12px] text-center font-sans text-[14px] font-medium leading-[150%] text-dark transition-colors duration-200 group-hover:text-primary md:h-[27px] md:w-[200px] md:px-0 md:text-[18px] md:leading-[150%]">
                <span className="max-w-full truncate px-3">{name}</span>
            </p>
        </Link>
    );
});

CategoryCard.displayName = "CategoryCard";

export default CategoryCard;
