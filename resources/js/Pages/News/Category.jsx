import { Link } from "@inertiajs/react";
import { useState } from "react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import NewsCard from "@/Components/LatestNews/NewsCard";
import { useI18n } from "@/Contexts/I18nContext";
import NewsSidebar from "@/Components/News/NewsSidebar";
import CloseIcon from "@/assets/icons/close-button.svg";
import NoArticlesFoundIcon from "@/assets/icons/no-articles-found.svg";
import FilterIcon from "@/assets/icons/filter.svg";
import MobileNewsFiltersDialog from "@/Components/News/MobileNewsFiltersDialog";
import Pagination from "@/Components/ui/Pagination";

export default function NewsCategory({
    posts = [],
    newsCategories = [],
    tags = [],
    selectedCategory = null,
    selectedTag = null,
    latestPosts = [],
    searchQuery = "",
}) {
    const { t } = useI18n();
    const newsItems = Array.isArray(posts) ? posts : (posts?.data ?? []);
    const categoryItems = Array.isArray(newsCategories) ? newsCategories : [];
    const latestItems = Array.isArray(latestPosts) ? latestPosts : [];
    const blogLabel = t("navigation.blog", { fallback: "Blog" });
    const resultsLabel = t("catalog.resultsFound", "Results Found");
    const allHref = typeof route === "function" ? route("news.index") : "/news";
    const emptyStateLabel = t("news.emptyState.title", "No articles found.");
    const emptyStateAlt = t("news.emptyState.imageAlt", "No articles found");
    const selectedCategoryName = selectedCategory?.name?.trim() || null;
    const clearAllLabel = t("catalog.activeFilters.clearAll", "Clear all");
    const tagsLabel = t("catalog.sections.tags", "Tags");
    const selectedTagLabel = typeof selectedTag === "string" ? selectedTag.trim() : "";
    const categoryHref = selectedCategory?.slug
        ? typeof route === "function"
            ? route("news.category", selectedCategory.slug)
            : `/news/category/${selectedCategory.slug}`
        : allHref;
    const clearCategoryQuery = new URLSearchParams();
    if (selectedTagLabel) {
        clearCategoryQuery.set("tag", selectedTagLabel);
    }
    if (searchQuery) {
        clearCategoryQuery.set("q", searchQuery);
    }
    const clearCategoryHref = clearCategoryQuery.toString()
        ? `${allHref}?${clearCategoryQuery.toString()}`
        : allHref;
    const activeQuery = {
        ...(selectedCategory?.slug ? { category: selectedCategory.slug } : {}),
        ...(selectedTagLabel ? { tag: selectedTagLabel } : {}),
        ...(searchQuery ? { q: searchQuery } : {}),
    };
    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
    const openMobileFilters = () => setIsMobileFiltersOpen(true);
    const closeMobileFilters = () => setIsMobileFiltersOpen(false);

    return (
        <>
            <StorefrontLayout
                wrapperClassName="text-gray-800"
                breadcrumbs={[
                    { label: t("breadcrumbs.home", "Home"), href: "/" },
                    { label: blogLabel },
                ]}
            >
                <main className="pb-7">
                    <section className="mx-auto max-w-[1320px] px-4 sm:px-6 py-7">
                        <div className="mb-4 space-y-3 lg:hidden">
                            <form action={categoryHref} method="get">
                                {selectedTagLabel ? (
                                    <input type="hidden" name="tag" value={selectedTagLabel} />
                                ) : null}
                                <div className="relative">
                                    <input
                                        type="search"
                                        name="q"
                                        defaultValue={searchQuery ?? ""}
                                        placeholder={t("common.searchPlaceholder", "Search...")}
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

                            <div className="flex items-center justify-between gap-3">
                                <button
                                    type="button"
                                    onClick={openMobileFilters}
                                    className="flex h-[36px] items-center justify-center gap-2 rounded-full bg-[#DB1A21] px-[18px] py-[10px] text-xss font-semibold text-white shadow-sm transition hover:bg-rose-500"
                                >
                                    <img
                                        src={FilterIcon}
                                        alt="filter"
                                        className="h-[11px] w-[13px]"
                                    />
                                    {t("catalog.filterAction", "Filter")}
                                </button>
                                <span className="text-sm text-[#667085]">
                                    <span className="font-medium text-[#1A1A1A]">
                                        {posts?.meta?.total ?? newsItems.length}
                                    </span>{" "}
                                    {resultsLabel}
                                </span>
                            </div>
                        </div>

                        <div className="grid gap-12 lg:grid-cols-[280px_minmax(0,1fr)] bg-white">
                            <div className="hidden lg:block">
                                <NewsSidebar
                                    categories={categoryItems}
                                    posts={newsItems}
                                    latestPosts={latestItems}
                                    tags={tags}
                                    selectedCategory={selectedCategory}
                                    selectedTag={selectedTagLabel || null}
                                    tagHrefBase={categoryHref}
                                    searchQuery={searchQuery}
                                    searchHref={categoryHref}
                                />
                            </div>

                            <div>
                                <div className="hidden lg:flex mb-5 flex-wrap items-center justify-between gap-3">
                                    <h2 className="text-lg font-semibold text-[#101828]">
                                        {selectedCategoryName ?? blogLabel}
                                    </h2>
                                    <span className="text-base">
                                        <span className="text-[#1A1A1A] font-medium">
                                            {newsItems.length}
                                        </span>{" "}
                                        <span className="text-[#667085]">{resultsLabel}</span>
                                    </span>
                                </div>

                                {selectedCategoryName || selectedTagLabel ? (
                                    <div className="mb-5 flex flex-wrap items-center gap-2">
                                        {selectedCategoryName ? (
                                            <Link
                                                href={clearCategoryHref}
                                                className="inline-flex items-center gap-2 rounded-[50px] bg-gray-50 px-4 py-2 text-sm tracking-wide text-gray-600 hover:bg-[#FFF1F0] hover:text-[#A8071A]"
                                            >
                                                <span
                                                    className="h-5 w-5 bg-current transition-colors"
                                                    style={{
                                                        maskImage: `url(${CloseIcon})`,
                                                        WebkitMaskImage: `url(${CloseIcon})`,
                                                        maskRepeat: "no-repeat",
                                                        WebkitMaskRepeat: "no-repeat",
                                                        maskSize: "contain",
                                                        WebkitMaskSize: "contain",
                                                        maskPosition: "center",
                                                        WebkitMaskPosition: "center",
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                {selectedCategoryName}
                                            </Link>
                                        ) : null}
                                        {selectedTagLabel ? (
                                            <a
                                                href={categoryHref}
                                                className="inline-flex items-center gap-2 rounded-[50px] bg-gray-50 px-4 py-2 text-sm tracking-wide text-gray-600 hover:bg-[#FFF1F0] hover:text-[#A8071A]"
                                            >
                                                <span
                                                    className="h-5 w-5 bg-current transition-colors"
                                                    style={{
                                                        maskImage: `url(${CloseIcon})`,
                                                        WebkitMaskImage: `url(${CloseIcon})`,
                                                        maskRepeat: "no-repeat",
                                                        WebkitMaskRepeat: "no-repeat",
                                                        maskSize: "contain",
                                                        WebkitMaskSize: "contain",
                                                        maskPosition: "center",
                                                        WebkitMaskPosition: "center",
                                                    }}
                                                    aria-hidden="true"
                                                />
                                                {tagsLabel}: {selectedTagLabel}
                                            </a>
                                        ) : null}
                                        <Link
                                            href={allHref}
                                            className="rounded-full border border-[#DB1A21] bg-transparent px-4 py-[6px] text-xs font-medium uppercase tracking-wide text-rose-600 transition hover:border-rose-600 hover:text-rose-700"
                                        >
                                            {clearAllLabel}
                                        </Link>
                                    </div>
                                ) : null}

                                <div className="grid gap-x-16 gap-y-8 sm:grid-cols-2 mb-8">
                                    {newsItems.length > 0 ? (
                                        newsItems.map((post) => (
                                            <NewsCard
                                                key={post.id}
                                                post={post}
                                                linkQuery={activeQuery}
                                            />
                                        ))
                                    ) : (
                                        <div className="col-span-full flex flex-col items-center justify-center px-6 py-16 text-center">
                                            <img
                                                src={NoArticlesFoundIcon}
                                                alt={emptyStateAlt}
                                                className="h-[172px] w-[172px]"
                                                loading="lazy"
                                            />
                                            <p className="mt-4 text-sm text-gray-500">
                                                {emptyStateLabel}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {newsItems.length > 0 ? (
                                    <Pagination
                                        links={posts?.meta?.links ?? posts?.links ?? []}
                                        meta={posts?.meta ?? posts ?? {}}
                                    />
                                ) : null}
                            </div>
                        </div>
                    </section>
                </main>
                <MobileNewsFiltersDialog
                    isOpen={isMobileFiltersOpen}
                    onClose={closeMobileFilters}
                    categories={categoryItems}
                    posts={newsItems}
                    latestPosts={latestItems}
                    tags={tags}
                    selectedCategory={selectedCategory}
                    selectedTag={selectedTagLabel || null}
                    tagHrefBase={categoryHref}
                    clearHref={allHref}
                />
            </StorefrontLayout>
        </>
    );
}
