import { Link } from "@inertiajs/react";
import compare from "@/assets/icons/compare-product.svg";
import heart from "@/assets/icons/heart.svg";
import basket from "@/assets/icons/basket.svg";

const PillBadge = ({ count }) =>
    count ? (
        <span className="absolute right-0 top-0.5 inline-flex h-5 w-5 items-center justify-center border border-white rounded-full bg-red-600 text-[10px] font-semibold text-white">
            {count}
        </span>
    ) : null;

export default function ActionButtons({
    openCart,
    cartCount,
    openCompare,
    compareCount,
    wishlistHref,
    wishlistCount,
}) {
    return (
        <div className="flex items-center">
            <div className="relative flex items-center">
                <button
                    type="button"
                    onClick={openCompare}
                    className="relative flex h-11 w-11 items-center justify-center text-gray-700 hover:text-red-500 transition"
                    aria-label="Compare products"
                >
                    <img src={compare} alt="Compare" className="w-7 h-7" />
                    <PillBadge count={compareCount ?? 0} />
                </button>

                <div className="mx-3 h-5 w-px bg-gray-200" />
            </div>
            <div className="relative flex items-center">
                <Link
                    href={wishlistHref ?? "#"}
                    className="relative flex h-11 w-11 items-center justify-center text-gray-700 hover:text-red-500 transition"
                    aria-label="Wishlist"
                >
                    <img src={heart} alt="Favorites" className="w-7 h-7" />
                    <PillBadge count={wishlistCount ?? 0} />
                </Link>

                <div className="mx-3 h-5 w-px bg-gray-200" />
            </div>
            <div className="relative flex items-center">
                <button
                    type="button"
                    onClick={openCart}
                    className="relative flex h-11 w-11 items-center justify-center text-gray-700 transition hover:text-red-500"
                    aria-label="Shopping cart"
                >
                    <img src={basket} alt="Basket" className="w-7 h-7" />
                    <PillBadge count={cartCount ?? 0} />
                </button>
            </div>
        </div>
    );
}
