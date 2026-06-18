import { Link } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";
import NewsSidebar from "@/Components/News/NewsSidebar";
import NewsCard from "@/Components/LatestNews/NewsCard";
import tagIcon from "@/assets/icons/tag.svg";
import datePicker from "@/assets/icons/date-picker.svg";
import facebookIcon from "@/assets/icons/facebook.svg";
import twitterIcon from "@/assets/icons/twitter.svg";
import pinterestIcon from "@/assets/icons/pinterest.svg";

export default function NewsShow({
    post = null,
    newsCategories = [],
    latestPosts = [],
    relatedPosts = [],
    tags = [],
    searchQuery = "",
}) {
    const { t } = useI18n();
    const queryFilters = (() => {
        if (typeof window === "undefined") {
            return { tag: null, q: null, category: null };
        }
        const params = new URLSearchParams(window.location.search);
        const tag = params.get("tag");
        const q = params.get("q");
        const category = params.get("category");
        return {
            tag: tag ? tag.trim() : null,
            q: q ? q.trim() : null,
            category: category ? category.trim() : null,
        };
    })();
    const categoryItems = Array.isArray(newsCategories) ? newsCategories : [];
    const selectedCategoryFromQuery = queryFilters.category
        ? (categoryItems.find((category) => category?.slug === queryFilters.category) ?? null)
        : null;
    const latestItems = Array.isArray(latestPosts) ? latestPosts : [];
    const relatedItems = Array.isArray(relatedPosts) ? relatedPosts : [];
    const tagItems = Array.isArray(post?.tags) ? post.tags.filter(Boolean) : [];
    if (!post) {
        return null;
    }

    const blogLabel = t("navigation.blog", { fallback: "Blog" });
    const postTitle = post.title ?? blogLabel;
    const allHref = typeof route === "function" ? route("news.index") : "/news";
    const shareLabel = t("news.shareLabel", "Share:");
    const shareUrl = (() => {
        if (typeof window !== "undefined") {
            return `${window.location.origin}${post?.href ?? ""}`;
        }
        return post?.href ?? "";
    })();
    const shareTitle = encodeURIComponent(postTitle);
    const encodedShareUrl = encodeURIComponent(shareUrl);
    const shareTargets = {
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedShareUrl}`,
        twitter: `https://twitter.com/intent/tweet?url=${encodedShareUrl}&text=${shareTitle}`,
        pinterest: `https://pinterest.com/pin/create/button/?url=${encodedShareUrl}&description=${shareTitle}`,
    };

    const contentHtml = post.content ?? "";

    return (
        <>
            <StorefrontLayout
                breadcrumbs={[
                    { label: t("breadcrumbs.home", "Home"), href: "/" },
                    { label: blogLabel, href: allHref },
                    { label: postTitle },
                ]}
            >
                <main className="pb-7">
                    <section className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:py-12 pt-2">
                        <div className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)] bg-white">
                            <div className="hidden lg:block">
                                <NewsSidebar
                                    categories={categoryItems}
                                    posts={latestItems}
                                    latestPosts={latestItems}
                                    tags={tags}
                                    selectedCategory={selectedCategoryFromQuery}
                                    selectedTag={queryFilters.tag}
                                    searchQuery={queryFilters.q ?? searchQuery}
                                    searchHref={allHref}
                                />
                            </div>

                            <div className="space-y-10">
                                <article className="space-y-6">
                                    {post.image ? (
                                        <img
                                            src={post.image}
                                            alt={post.title}
                                            className="w-full rounded-[8px] object-cover"
                                        />
                                    ) : null}

                                    <div className="space-y-3">
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-[#808080]">
                                            {post.category ? (
                                                <span className="flex items-center gap-1">
                                                    <img
                                                        src={tagIcon}
                                                        alt="Tag"
                                                        className="h-4 w-4"
                                                    />
                                                    <span className="text-sm font-normal">
                                                        {post.category}
                                                    </span>
                                                </span>
                                            ) : null}
                                            {post.date ? (
                                                <span className="flex items-center gap-1">
                                                    <img
                                                        src={datePicker}
                                                        alt="Date"
                                                        className="h-4 w-4"
                                                    />
                                                    <span className="text-sm font-normal">
                                                        {post.date}
                                                    </span>
                                                </span>
                                            ) : null}
                                        </div>
                                        <h1 className="text-[16px] lg:text-[32px] font-semibold text-[#101828]">
                                            {postTitle}
                                        </h1>
                                    </div>

                                    <div
                                        className="space-y-5 text-sm leading-relaxed text-[#475467]"
                                        dangerouslySetInnerHTML={{ __html: contentHtml }}
                                    />

                                    {tagItems.length > 0 ? (
                                        <div className="flex flex-wrap items-center gap-3">
                                            <p className="text-sm font-semibold text-[#101828]">
                                                {t("catalog.sections.tags", "Tags")}:
                                            </p>
                                            <div className="flex flex-wrap gap-2">
                                                {tagItems.map((tagItem) => (
                                                    <Link
                                                        key={tagItem}
                                                        href={`${allHref}?tag=${encodeURIComponent(tagItem)}`}
                                                        className="rounded-full bg-[#F2F2F2] px-4 py-1.5 text-xs text-[#1A1A1A] transition hover:bg-primary hover:text-white"
                                                    >
                                                        {tagItem}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    ) : null}

                                    <div className="flex flex-wrap items-center gap-3 text-sm text-[#101828]">
                                        <span>{shareLabel}</span>
                                        <div className="flex items-center gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    window.open(shareTargets.facebook, "_blank")
                                                }
                                                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#DB1A21] text-white"
                                                aria-label="Share on Facebook"
                                            >
                                                <img
                                                    src={facebookIcon}
                                                    alt="Facebook"
                                                    className="h-3.5 w-3.5"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    window.open(shareTargets.twitter, "_blank")
                                                }
                                                className="flex h-7 w-7 items-center justify-center rounded-full text-[#1A1A1A] hover:text-[#DB1A21]"
                                                aria-label="Share on Twitter"
                                            >
                                                <img
                                                    src={twitterIcon}
                                                    alt="Twitter"
                                                    className="h-3.5 w-3.5"
                                                />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    window.open(shareTargets.pinterest, "_blank")
                                                }
                                                className="flex h-7 w-7 items-center justify-center rounded-full text-[#1A1A1A] hover:text-[#DB1A21]"
                                                aria-label="Share on Pinterest"
                                            >
                                                <img
                                                    src={pinterestIcon}
                                                    alt="Pinterest"
                                                    className="h-3.5 w-3.5"
                                                />
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            </div>
                        </div>

                        {relatedItems.length > 0 ? (
                            <section className="hidden lg:block mt-14">
                                <div className="mx-auto max-w-[1320px]">
                                    <div className="flex flex-col items-center gap-3 text-center">
                                        <div className="max-w-2xl">
                                            <h2 className="text-[18px] lg:text-[32px] font-semibold text-gray-900">
                                                {t("news.relatedArticles", "Related Articles")}
                                            </h2>
                                        </div>
                                    </div>
                                    <div className="mt-[10px] flex items-center justify-center gap-1 lg:mt-3">
                                        <span className="h-1 w-3 bg-rose-200"></span>
                                        <span className="h-1 w-10 bg-rose-500"></span>
                                        <span className="h-1 w-3 bg-rose-200"></span>
                                    </div>

                                    <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {relatedItems.map((item) => (
                                            <NewsCard key={item.id} post={item} />
                                        ))}
                                    </div>
                                </div>
                            </section>
                        ) : null}
                    </section>
                </main>
            </StorefrontLayout>
        </>
    );
}
