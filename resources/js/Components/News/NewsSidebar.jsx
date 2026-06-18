import PropTypes from "prop-types";
import { Link } from "@inertiajs/react";
import { useMemo, useState } from "react";
import datePicker from "@/assets/icons/date-picker.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function NewsSidebar({
    categories = [],
    selectedCategory = null,
    selectedTag = null,
    posts = [],
    latestPosts = [],
    tags = null,
    tagHrefBase = null,
    onCategorySelect = null,
    onTagSelect = null,
    showSearch = true,
    searchQuery = "",
    searchHref = null,
}) {
    const { t } = useI18n();
    const categoryItems = Array.isArray(categories) ? categories : [];
    const latestItems = Array.isArray(latestPosts)
        ? latestPosts.slice(0, 3)
        : Array.isArray(posts)
          ? posts.slice(0, 3)
          : [];
    const tagItems = useMemo(() => {
        if (Array.isArray(tags)) {
            return tags.map((tag) => (typeof tag === "string" ? tag.trim() : "")).filter(Boolean);
        }
        if (!Array.isArray(posts)) return [];
        const uniqueTags = new Set();
        posts.forEach((post) => {
            if (!Array.isArray(post?.tags)) return;
            post.tags.forEach((tag) => {
                const trimmed = typeof tag === "string" ? tag.trim() : "";
                if (trimmed) {
                    uniqueTags.add(trimmed);
                }
            });
        });
        return Array.from(uniqueTags);
    }, [posts, tags]);
    const allCategoriesLabel = t("navigation.allCategories", { fallback: "All Categories" });
    const tagsLabel = t("catalog.sections.tags", "Tags");
    const latestLabel = t("home.latestNews", "Latest News");
    const searchPlaceholder = t("common.searchPlaceholder", "Search...");
    const allHref = typeof route === "function" ? route("news.index") : "/news";
    const tagBaseHref = tagHrefBase ?? allHref;
    const searchAction = searchHref ?? allHref;
    const getCategoryHref = (slug) => {
        const baseHref =
            typeof route === "function" ? route("news.category", slug) : `/news/category/${slug}`;
        const params = new URLSearchParams();

        if (typeof selectedTag === "string" && selectedTag.trim()) {
            params.set("tag", selectedTag.trim());
        }
        if (typeof searchQuery === "string" && searchQuery.trim()) {
            params.set("q", searchQuery.trim());
        }

        const query = params.toString();
        return query ? `${baseHref}?${query}` : baseHref;
    };
    const [openSections, setOpenSections] = useState({
        categories: true,
        tags: true,
    });

    const toggleSection = (key) => {
        setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    return (
        <aside>
            {showSearch ? (
                <div className="mb-4">
                    <form action={searchAction} method="get">
                        {selectedTag ? (
                            <input type="hidden" name="tag" value={selectedTag} />
                        ) : null}
                        <div className="relative">
                            <input
                                type="search"
                                name="q"
                                defaultValue={searchQuery ?? ""}
                                placeholder={searchPlaceholder}
                                className="w-full rounded-[6px] border border-[#EFEFEF] bg-white py-2.5 pl-10 pr-4 text-sm text-[#101828] placeholder:text-[#98A2B3] focus:border-[#DB1A21] focus:outline-none"
                            />
                            <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#98A2B3]"
                            >
                                <circle cx="11" cy="11" r="7" />
                                <path d="M20 20l-3.5-3.5" />
                            </svg>
                        </div>
                    </form>
                </div>
            ) : null}

            {categoryItems.some((category) => category?.name?.trim()) ? (
                <div className="border-b border-gray-100">
                    <button
                        type="button"
                        onClick={() => toggleSection("categories")}
                        className="flex w-full items-center justify-between py-3 text-left"
                    >
                        <span className="text-[16px] font-medium text-gray-900">
                            {allCategoriesLabel}
                        </span>
                        <svg
                            className={`h-5 w-5 text-gray-900 transition ${
                                openSections.categories ? "rotate-180" : ""
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </button>
                    {openSections.categories ? (
                        <div className="pb-4 pt-1">
                            <div className="space-y-3 text-sm">
                                {categoryItems
                                    .filter((category) => category?.name?.trim())
                                    .map((category) => {
                                        const isActive = selectedCategory?.slug === category.slug;
                                        const item = (
                                            <>
                                                <span
                                                    className={`relative inline-flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                                                        isActive
                                                            ? "border-[#DB1A21]"
                                                            : "border-gray-300"
                                                    }`}
                                                >
                                                    <span
                                                        className={`h-2.5 w-2.5 rounded-full transition ${
                                                            isActive
                                                                ? "bg-[#DB1A21]"
                                                                : "bg-transparent"
                                                        }`}
                                                    />
                                                </span>
                                                <span
                                                    className={`font-normal ${
                                                        isActive
                                                            ? "text-[#DB1A21]"
                                                            : "text-gray-900"
                                                    }`}
                                                >
                                                    {category.name}
                                                </span>
                                            </>
                                        );

                                        if (typeof onCategorySelect === "function") {
                                            return (
                                                <button
                                                    key={category.id}
                                                    type="button"
                                                    onClick={() => onCategorySelect(category.slug)}
                                                    className="flex items-center gap-2 text-left"
                                                    aria-pressed={isActive}
                                                >
                                                    {item}
                                                </button>
                                            );
                                        }

                                        return (
                                            <Link
                                                key={category.id}
                                                href={getCategoryHref(category.slug)}
                                                className="flex items-center gap-2"
                                                aria-current={isActive ? "page" : undefined}
                                            >
                                                {item}
                                            </Link>
                                        );
                                    })}
                            </div>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {tagItems.length > 0 ? (
                <div className="border-b border-gray-100">
                    <button
                        type="button"
                        onClick={() => toggleSection("tags")}
                        className="flex w-full items-center justify-between py-3 text-left"
                    >
                        <span className="text-[16px] font-medium text-gray-900">{tagsLabel}</span>
                        <svg
                            className={`h-5 w-5 text-gray-900 transition ${
                                openSections.tags ? "rotate-180" : ""
                            }`}
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M6 9l6 6 6-6" />
                        </svg>
                    </button>
                    {openSections.tags ? (
                        <div className="pb-4 pt-1">
                            <div className="flex flex-wrap gap-2">
                                {tagItems.map((tagItem) => {
                                    const isActiveTag =
                                        typeof selectedTag === "string" &&
                                        selectedTag.trim() === tagItem;
                                    const tagClassName = `rounded-full px-4 py-1.5 text-xs transition ${
                                        isActiveTag
                                            ? "bg-primary text-white"
                                            : "bg-[#F2F2F2] text-[#1A1A1A] hover:bg-primary hover:text-white"
                                    }`;

                                    if (typeof onTagSelect === "function") {
                                        return (
                                            <button
                                                key={tagItem}
                                                type="button"
                                                onClick={() => onTagSelect(tagItem)}
                                                className={tagClassName}
                                                aria-pressed={isActiveTag}
                                            >
                                                {tagItem}
                                            </button>
                                        );
                                    }

                                    return (
                                        <Link
                                            key={tagItem}
                                            href={`${tagBaseHref}?tag=${encodeURIComponent(tagItem)}`}
                                            className={tagClassName}
                                        >
                                            {tagItem}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ) : null}
                </div>
            ) : null}

            <div>
                <div className="py-3 text-left">
                    <span className="text-[16px] font-medium text-gray-900">{latestLabel}</span>
                </div>
                <div className="pb-1 pt-1">
                    <div className="space-y-4">
                        {latestItems
                            .filter((post) => post?.title?.trim())
                            .map((post) => (
                                <Link
                                    key={post.id}
                                    href={post.href ?? "#"}
                                    className="flex items-center gap-3"
                                >
                                    <div className="h-[76px] w-[100px] flex-shrink-0 overflow-hidden rounded-[6px] bg-gray-100">
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <p className="line-clamp-2 text-base font-medium text-[#1A1A1A]">
                                            {post.title}
                                        </p>
                                        {post.date ? (
                                            <p className="mt-1 flex items-center gap-1 text-xs text-[#808080]">
                                                <img
                                                    src={datePicker}
                                                    alt="Date"
                                                    className="h-3.5 w-3.5"
                                                />
                                                {post.date}
                                            </p>
                                        ) : null}
                                    </div>
                                </Link>
                            ))}
                    </div>
                </div>
            </div>
        </aside>
    );
}

NewsSidebar.propTypes = {
    categories: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            name: PropTypes.string,
            slug: PropTypes.string,
        })
    ),
    selectedCategory: PropTypes.shape({
        id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
        name: PropTypes.string,
        slug: PropTypes.string,
    }),
    selectedTag: PropTypes.string,
    posts: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            title: PropTypes.string,
            image: PropTypes.string,
            date: PropTypes.string,
            href: PropTypes.string,
            tags: PropTypes.arrayOf(PropTypes.string),
        })
    ),
    latestPosts: PropTypes.arrayOf(
        PropTypes.shape({
            id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
            title: PropTypes.string,
            image: PropTypes.string,
            date: PropTypes.string,
            href: PropTypes.string,
        })
    ),
    tags: PropTypes.arrayOf(PropTypes.string),
    tagHrefBase: PropTypes.string,
    onCategorySelect: PropTypes.func,
    onTagSelect: PropTypes.func,
    showSearch: PropTypes.bool,
    searchQuery: PropTypes.string,
    searchHref: PropTypes.string,
};
