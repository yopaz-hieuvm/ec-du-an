import { create } from "zustand";
import { router } from "@inertiajs/react";
import { buildCatalogUrl } from "@/lib/catalog/buildCatalogUrl";

const defaultFilters = {
    min_price: null,
    max_price: null,
    rating: null,
    brand: [],
    category: null,
    sort: null,
    q: null,
};

export const useCatalogFiltersStore = create((set, get) => ({
    filters: { ...defaultFilters },
    initialized: false,
    filterKeys: [],

    hydrateFromServer: (serverFilters) => {
        set((state) => {
            if (state.initialized) {
                return state;
            }

            const merged = {
                ...state.filters,
                ...serverFilters,
            };

            const keys = Array.isArray(serverFilters?.filterKeys)
                ? serverFilters.filterKeys
                : state.filterKeys;

            return {
                filters: merged,
                initialized: true,
                filterKeys: keys,
            };
        });
    },

    setFilter: (key, value) => {
        set((state) => ({
            filters: {
                ...state.filters,
                [key]: value,
            },
        }));
    },

    clearAll: () => {
        set({
            filters: { ...defaultFilters },
            initialized: false,
        });
    },

    getAppliedFilters: () => {
        return get().filters;
    },

    applyFilters: () => {
        const { filters, filterKeys } = get();
        const url = buildCatalogUrl(filters, filterKeys);

        console.log(url);

        router.visit(url, {
            replace: true,
            preserveState: true,
            preserveScroll: true,
        });

        if (typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    },
}));
