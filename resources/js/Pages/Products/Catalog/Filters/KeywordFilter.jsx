import { useEffect, useRef, useState } from "react";

import { useI18n } from "@/Contexts/I18nContext";
import { usePage } from "@inertiajs/react";
import { useCatalogFiltersStore } from "@/stores/catalogFilters";
import SearchIcon from "@/assets/icons/search-2.svg";

export default function KeywordFilter({ value: initialValue = "", onChange, autoApply = true }) {
    const { t } = useI18n();
    const page = usePage();
    const applyFilters = useCatalogFiltersStore((s) => s.applyFilters);
    const currentQuery = useCatalogFiltersStore((s) => s.filters.q ?? "");
    const setFilter = useCatalogFiltersStore((s) => s.setFilter);
    const applyTimeoutRef = useRef(null);

    const [value, setValue] = useState(initialValue ?? currentQuery);

    useEffect(() => {
        const url = page.url || "";
        const params = new URLSearchParams(url.split("?")[1] || "");
        const queryValue = params.get("q");

        if (queryValue !== null && currentQuery === null) {
            setFilter("q", queryValue);
            setValue(queryValue);
        }
    }, [currentQuery, page.url, setFilter]);

    const handleChange = (event) => {
        const updated = event.target.value;
        setValue(updated);
        setFilter("q", updated || null);

        if (autoApply) {
            if (applyTimeoutRef.current) {
                clearTimeout(applyTimeoutRef.current);
            }

            applyTimeoutRef.current = setTimeout(() => {
                applyFilters();
            }, 400);
        }

        if (typeof onChange === "function") {
            onChange(updated);
        }
    };

    useEffect(
        () => () => {
            if (applyTimeoutRef.current) {
                clearTimeout(applyTimeoutRef.current);
            }
        },
        []
    );

    useEffect(() => {
        if (!autoApply && applyTimeoutRef.current) {
            clearTimeout(applyTimeoutRef.current);
        }
    }, [autoApply]);

    useEffect(() => {
        if (currentQuery === value) {
            return;
        }

        setValue(currentQuery);
    }, [currentQuery, value]);

    return (
        <div className="hidden relative mb-[10px] lg:block">
            <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
                <img src={SearchIcon} alt="search" className="w-6 h-6" />
            </div>
            <input
                type="text"
                value={value}
                onChange={handleChange}
                placeholder={t("catalog.filters.keywordPlaceholder", "Search…")}
                className="w-full h-12 rounded-[6px] border border-[#E6E6E6] bg-white pl-12 pr-4 py-3 text-sm text-gray-700 placeholder:text-gray-400 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
        </div>
    );
}
