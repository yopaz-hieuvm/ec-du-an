import { memo } from "react";
import { highlightText } from "./searchHelpers.jsx";

const SearchResultCard = ({ product, highlight }) => {
    const ratingValue = product.rating ?? 0;

    return (
        <a
            href={product.url ?? "#"}
            className="flex w-full items-center gap-3 bg-white p-2 hover:bg-[#FFF1F0] transition no-underline text-inherit"
        >
            <div className="h-[90px] w-[90px] flex-shrink-0 overflow-hidden rounded-lg bg-gray-50">
                <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                    loading="lazy"
                />
            </div>
            <div className="flex flex-col justify-between gap-2 flex-1">
                <p className="text-[14px] font-medium text-[#1a1a1a] line-clamp-2 leading-snug">
                    {highlightText(product.name, highlight)}
                </p>
                <div className="flex items-center gap-1 text-[#FFEC3D]">
                    {[1, 2, 3, 4, 5].map((starIndex) => (
                        <svg
                            key={starIndex}
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill={starIndex <= Math.floor(ratingValue) ? "currentColor" : "none"}
                            stroke="currentColor"
                            className="h-4 w-4"
                        >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))}
                    <span className="text-xs text-[#808080]">({ratingValue.toFixed(1)})</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                    <span className="text-[16px] font-semibold text-[#d71e28]">
                        {product.price_display}
                    </span>
                    <span className="text-xs line-through text-gray-400">
                        {product.old_price_display}
                    </span>
                </div>
            </div>
        </a>
    );
};

export default memo(SearchResultCard);
