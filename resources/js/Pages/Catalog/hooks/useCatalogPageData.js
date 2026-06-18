import { useMemo } from "react";
import { usePage } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";

const useCatalogPageData = () => {
    const { products, filters, meta, category, auth, breadcrumbs, seller, pageType } =
        usePage().props ?? {};
    const { t } = useI18n();

    const resolvedMeta = useMemo(() => meta ?? {}, [meta]);

    const resolvedBreadcrumbs = useMemo(() => {
        const baseBreadcrumbs = Array.isArray(breadcrumbs) ? breadcrumbs : [];
        const searchQuery = filters?.q ?? null;

        if (searchQuery) {
            const searchResultsLabel = t("catalog.searchResults", {
                fallback: `Search results "${searchQuery}"`,
                values: { query: searchQuery },
            });

            return [...baseBreadcrumbs, { label: searchResultsLabel }];
        }

        return baseBreadcrumbs;
    }, [breadcrumbs, filters?.q, t]);

    return {
        auth,
        products,
        filters,
        category,
        seller,
        meta: resolvedMeta,
        breadcrumbs: resolvedBreadcrumbs,
        pageType: pageType ?? "category",
    };
};

export default useCatalogPageData;
