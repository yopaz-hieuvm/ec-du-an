import { useEffect, useMemo, useRef, useState } from "react";
import search from "@/assets/icons/search.svg";
import useTypingPlaceholder from "@/hooks/useTypingPlaceholder";
import { getSearchPlaceholderPhrases } from "@/constants/searchPlaceholderPhrases";
import noResultFoundImg from "@/assets/images/no-result-found.png";
import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import { productSearchService } from "@/services/productSearchService";
import useDebounce from "@/hooks/useDebounce";
import SearchResultCard from "./SearchResultCard";
import { useI18n } from "@/Contexts/I18nContext";

const SKELETON_COUNT = 3;

const SearchSkeleton = () => (
    <div className="space-y-3 px-4 py-3">
        {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
            <div key={index} className="flex items-center gap-3 animate-pulse">
                <span className="block h-[90px] w-[90px] rounded-lg bg-gray-200" />
                <div className="flex-1 space-y-2">
                    <span className="block h-3 w-3/5 rounded bg-gray-200" />
                    <span className="block h-3 w-2/5 rounded bg-gray-200" />
                    <span className="block h-3 w-1/4 rounded bg-gray-200" />
                </div>
            </div>
        ))}
    </div>
);

export default function Search() {
    const { t } = useI18n();
    const [isFocused, setIsFocused] = useState(false);
    const placeholderText = useTypingPlaceholder(
        useMemo(() => getSearchPlaceholderPhrases(t), [t])
    );
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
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
        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setShowDropdown(false);
                setIsFocused(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleFocus = () => {
        setIsFocused(true);
        if (query.trim().length > 1) {
            setShowDropdown(true);
        }
    };

    const handleBlur = (event) => {
        if (containerRef.current?.contains(event.relatedTarget)) {
            return;
        }
        setIsFocused(false);
    };

    const handleSearchRedirect = () => {
        const trimmed = query.trim();
        if (!trimmed) return;
        window.location.href = `/products?q=${encodeURIComponent(trimmed)}`;
    };

    const handleKeyDown = (event) => {
        if (event.key === "Enter") {
            event.preventDefault();
            handleSearchRedirect();
        }
    };

    return (
        <div className="flex flex-1 items-center justify-center">
            <div ref={containerRef} className="relative w-full max-w-[562px]">
                <div className="flex w-full items-center overflow-hidden rounded-full border border-gray-200 bg-white shadow-[0_2px_10px_rgba(0,0,0,0.04)]">
                    <input
                        type="text"
                        placeholder={isFocused ? "" : placeholderText || "Search..."}
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        onFocus={handleFocus}
                        onBlur={handleBlur}
                        onKeyDown={handleKeyDown}
                        className="flex-1 bg-transparent border-none px-5 py-3 text-sm text-dark placeholder:text-[#B0B0B0] focus:outline-none focus:ring-0 focus:border-transparent"
                    />
                    <button
                        type="button"
                        onClick={handleSearchRedirect}
                        className="flex h-12 w-[86px] items-center justify-center rounded-full bg-[#D71E28] text-white transition hover:bg-[#C21721]"
                    >
                        <img src={search} alt="Search" />
                    </button>
                </div>

                {showDropdown && (
                    <div
                        className="absolute top-full left-0 w-full mt-2
                        rounded-md overflow-hidden
                        bg-white shadow-xl border border-gray-100 z-50 transition-all animate-fadeIn"
                    >
                        {isLoading ? (
                            <SearchSkeleton />
                        ) : results.length === 0 ? (
                            <div className="flex flex-col items-center justify-center px-5 py-10 text-gray-500 text-sm">
                                <img
                                    src={noResultFoundImg}
                                    alt="No results"
                                    className="mb-5 opacity-70"
                                />
                                <p className="text-sm text-[#808080]">
                                    {t("search.noResults", "No result found!")}
                                </p>
                            </div>
                        ) : (
                            <div className="max-h-[420px] overflow-y-auto">
                                {results.map((item) => (
                                    <div key={item.id} className="mb-2 last:mb-0">
                                        <SearchResultCard product={item} highlight={query} />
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
                                    <img src={arrowRightRed} alt="Search" className="w-4 h-4" />
                                </a>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
