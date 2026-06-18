import { Link, usePage } from "@inertiajs/react";
import { useMemo } from "react";
import { useI18n } from "@/Contexts/I18nContext";

const CategoryFilter = ({ group, pageType = "category" }) => {
    const { t } = useI18n();
    const categories = Array.isArray(group?.options) ? group.options : [];
    const page = usePage();

    const searchUrl = useMemo(() => {
        const origin =
            typeof window !== "undefined" && window.location?.origin
                ? window.location.origin
                : "http://localhost";
        return new URL(page.url ?? "/products", origin);
    }, [page.url]);

    const buildSearchHref = (categoryId, isActive) => {
        if (!searchUrl) {
            return "/products";
        }

        const resolvedId = categoryId ?? null;
        const url = new URL(searchUrl.href);
        const params = url.searchParams;

        if (isActive) {
            params.delete("category_id");
        } else if (resolvedId !== null) {
            params.set("category_id", resolvedId);
        }

        params.delete("page");

        const query = params.toString();
        const path = url.pathname || "/products";

        return query ? `${path}?${query}` : path;
    };

    if (categories.length === 0) {
        return (
            <p className="text-sm text-gray-500">
                {t("catalog.noCategories", "No categories available.")}
            </p>
        );
    }

    return (
        <div className="space-y-3">
            {categories.map((category, index) => {
                const currentValue = category?.value ?? category?.id ?? category?.name;
                const content = (
                    <span className="flex items-center gap-2">
                        <span
                            className={`relative inline-flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                category?.active ? "border-primary" : "border-gray-300"
                            }`}
                        >
                            <span
                                className={`h-2.5 w-2.5 rounded-full transition ${
                                    category?.active ? "bg-primary" : "bg-transparent"
                                }`}
                            />
                        </span>
                        <span
                            className={`font-normal ${
                                category?.active ? "text-primary" : "text-gray-900"
                            }`}
                        >
                            {category?.label ?? category?.name}
                        </span>
                    </span>
                );

                const className = "flex cursor-pointer items-center justify-between text-sm";
                const key = currentValue ?? `category-${index}`;
                const isSearchContext = pageType === "search";
                const href = isSearchContext
                    ? buildSearchHref(category?.value ?? category?.id, category?.active)
                    : category?.url;

                if (href) {
                    return (
                        <Link
                            key={key}
                            href={href}
                            className={className}
                            aria-current={category?.active ? "page" : undefined}
                            preserveScroll
                        >
                            {content}
                        </Link>
                    );
                }

                return (
                    <div key={key} className={className}>
                        {content}
                    </div>
                );
            })}
        </div>
    );
};

export default CategoryFilter;
