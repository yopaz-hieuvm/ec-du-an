import { Link } from "@inertiajs/react";
import { useEffect, useRef, useState } from "react";
import logo from "@/assets/logo-metmall.webp";
import noResultFoundImg from "@/assets/images/no-result-found.png";
import searchIcon from "@/assets/icons/search-3.svg";
import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import { useI18n } from "@/Contexts/I18nContext";
import useDebounce from "@/hooks/useDebounce";
import productSearchService from "@/services/productSearchService";

const PillBadge = ({ count }) =>
    count ? (
        <span className="absolute right-[-4px] top-[-4px] inline-flex h-3 w-3 items-center justify-center border border-white rounded-full bg-red-600 text-[7px] font-semibold text-white">
            {count}
        </span>
    ) : null;

const SearchResultCard = ({ product, highlight, href }) => {
    const highlightText = (text, keyword) => {
        if (!keyword) return text;
        const regex = new RegExp(`(${keyword})`, "gi");
        return text.split(regex).map((part, i) =>
            regex.test(part) ? (
                <mark key={i} className="bg-yellow-300 text-black px-0.5 rounded-sm">
                    {part}
                </mark>
            ) : (
                part
            )
        );
    };

    const ratingValue = product.rating ?? 0;

    return (
        <a
            href={href ?? "#"}
            className="flex w-full items-center gap-3 rounded-md bg-white p-2 hover:bg-[#FFF8F8] transition no-underline text-inherit"
        >
            <div className="h-[70px] w-[70px] flex-shrink-0 overflow-hidden rounded-lg bg-gray-50">
                <img
                    src={product.image}
                    alt={product.name}
                    className="h-full w-full object-cover"
                />
            </div>
            <div className="flex flex-col flex-1">
                <p className="text-[14px] font-medium text-[#1a1a1a] leading-snug line-clamp-2">
                    {highlightText(product.name, highlight)}
                </p>
                <div className="flex items-center gap-1 text-[#FFEC3D]">
                    {[1, 2, 3, 4, 5].map((i) => (
                        <svg
                            key={i}
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20"
                            fill={i <= ratingValue ? "currentColor" : "none"}
                            stroke="currentColor"
                            className="h-4 w-4"
                        >
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                    ))}
                    <span className="text-xs text-[#808080] ml-1">({ratingValue.toFixed(1)})</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                    <span className="text-[15px] font-semibold text-[#d71e28]">
                        {product.price_display}
                    </span>
                    {product.old_price_display && (
                        <span className="text-xs line-through text-gray-400">
                            {product.old_price_display}
                        </span>
                    )}
                </div>
            </div>
        </a>
    );
};

export default function MobileHeaderBar({
    Icon,
    user,
    userName,
    userInitial,
    cartCount,
    openCart,
    searchPlaceholder,
    loginHref,
    onOpenMenu = () => {},
}) {
    const { t } = useI18n();
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const inputRef = useRef(null);
    const containerRef = useRef(null);
    const requestIdRef = useRef(0);
    const debouncedQuery = useDebounce(query, 300);

    const trimmedDebouncedQuery = debouncedQuery.trim();
    const shouldSearch = trimmedDebouncedQuery.length > 1;

    useEffect(() => {
        if (!shouldSearch) {
            setResults([]);
            setShowDropdown(false);
            setIsLoading(false);
            return;
        }

        const currentRequestId = ++requestIdRef.current;
        setIsLoading(true);
        setShowDropdown(true);

        productSearchService
            .search(trimmedDebouncedQuery)
            .then((data) => {
                if (currentRequestId !== requestIdRef.current) return;
                setResults(data);
            })
            .catch(() => {
                if (currentRequestId !== requestIdRef.current) return;
                setResults([]);
            })
            .finally(() => {
                if (currentRequestId === requestIdRef.current) {
                    setIsLoading(false);
                }
            });
    }, [shouldSearch, trimmedDebouncedQuery]);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (isSearchOpen) {
            inputRef.current?.focus();
        }
    }, [isSearchOpen]);

    return (
        <div className="border-b border-gray-100 bg-white lg:hidden relative">
            <div className="mx-auto w-full max-w-[1320px] px-4 py-4" ref={containerRef}>
                <div className="flex items-center justify-between gap-4">
                    <button
                        type="button"
                        className="flex items-center justify-center rounded-lg p-2 text-gray-800 transition focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                        aria-label="Open navigation"
                        onClick={onOpenMenu}
                    >
                        <Icon name="menu" className="h-6 w-6" />
                    </button>

                    <Link
                        href={route("home")}
                        className="flex flex-1 items-center gap-1"
                        aria-label="Metmall home"
                    >
                        <span className="flex w-[110px] h-[31px] items-center justify-center rounded-xl bg-white">
                            <img
                                src={logo}
                                alt="Metmall"
                                width="110"
                                height="31"
                                className="h-full w-full object-contain"
                                decoding="async"
                            />
                        </span>
                    </Link>

                    <div className="flex items-center gap-[12px]">
                        <button
                            type="button"
                            className="flex h-6 w-6 items-center justify-center text-gray-800 transition hover:text-primary"
                            aria-label={isSearchOpen ? "Close search" : "Open search"}
                            onClick={() => {
                                setIsSearchOpen((prev) => {
                                    if (prev) {
                                        setShowDropdown(false);
                                    }
                                    return !prev;
                                });
                            }}
                        >
                            <img src={searchIcon} alt="Search" />
                        </button>

                        <Link
                            href={
                                user
                                    ? route("account.overview")
                                    : (loginHref ??
                                      (typeof route === "function" ? route("login") : "/login"))
                            }
                            className="flex h-6 w-6 items-center justify-center text-gray-800 transition hover:text-primary"
                            aria-label={user ? "My account" : "Sign in"}
                        >
                            {user ? (
                                user.profile_photo_url ? (
                                    <img
                                        src={user.profile_photo_url}
                                        alt={userName}
                                        className="h-[24px] w-[24px] rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="text-base font-semibold">{userInitial}</span>
                                )
                            ) : (
                                <Icon name="user" className="h-[18px] w-[18px]" />
                            )}
                        </Link>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={openCart}
                                className="flex h-[18px] w-[18px] items-center justify-center text-gray-800 transition hover:text-primary focus:outline-none focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
                                aria-label="Cart"
                            >
                                <Icon name="bag" className="h-[18px] w-[18px]" />
                            </button>
                            <PillBadge count={cartCount ?? 0} />
                        </div>
                    </div>
                </div>

                {isSearchOpen && (
                    <div className="mt-4 relative">
                        <div className="relative flex items-center bg-white rounded-full shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                placeholder={searchPlaceholder || "Search..."}
                                onChange={(e) => setQuery(e.target.value)}
                                onFocus={() => {
                                    if (query.trim().length > 1) setShowDropdown(true);
                                }}
                                className="
                                    w-full
                                    px-5 py-2.5 pr-16
                                    text-sm text-gray-800 placeholder:text-gray-400
                                    border border-gray-200
                                    rounded-full
                                    focus:outline-none focus:ring-0
                                    focus:border-gray-300
                                "
                            />
                            <button
                                className="
                                    absolute top-0 right-0
                                    h-full w-16
                                    rounded-full
                                    bg-[#D71E28]
                                    text-white
                                    flex items-center justify-center
                                    hover:bg-[#C21721]
                                "
                            >
                                <svg
                                    className="h-5 w-5"
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        d="M21 21l-4.35-4.35M10 18a8 8 0 100-16 8 8 0 000 16z"
                                    />
                                </svg>
                            </button>
                        </div>
                        {showDropdown && (
                            <div className="absolute top-full left-0 w-full mt-2 bg-white border border-gray-200 rounded-md shadow-lg z-50">
                                {isLoading ? (
                                    <div className="p-5 text-center text-gray-500 text-sm">
                                        Searching...
                                    </div>
                                ) : results.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center p-6 text-gray-500 text-sm">
                                        <img
                                            src={noResultFoundImg}
                                            alt="No results"
                                            className="mb-4 w-32 opacity-70"
                                        />
                                        <p>{t("search.noResults", "No result found!")}</p>
                                    </div>
                                ) : (
                                    <div className="max-h-[400px] overflow-y-auto p-3">
                                        {results.map((item) => (
                                            <div key={item.id} className="mb-2 last:mb-0">
                                                <SearchResultCard
                                                    product={item}
                                                    highlight={query}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                )}

                                {results.length > 0 && !isLoading && (
                                    <div className="border-t border-gray-100 px-5 py-4 text-center">
                                        <a
                                            href={`/products?q=${encodeURIComponent(query.trim())}`}
                                            className="text-base font-medium text-[#DB1A21] hover:underline flex items-center justify-center gap-3 mx-auto"
                                        >
                                            {t("search.viewAllResult", "View all result")}
                                            <img
                                                src={arrowRightRed}
                                                alt="Search"
                                                className="w-4 h-4"
                                            />
                                        </a>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
