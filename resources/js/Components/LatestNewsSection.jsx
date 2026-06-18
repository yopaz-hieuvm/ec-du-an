import PropTypes from "prop-types";
import { Link } from "@inertiajs/react";
import NewsCard from "./LatestNews/NewsCard";
import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function LatestNewsSection({ posts = [] }) {
    const { t } = useI18n();
    if (!Array.isArray(posts) || posts.length === 0) return null;
    const heading = t("home.latestNews", "Latest News");
    const viewAllLabel = t("home.viewAll", "View All");

    return (
        <section className="mx-auto max-w-[1320px] px-4 mt-[28px] mb-16">
            <div className="mb-6 flex items-center justify-between">
                <h2 className="text-lg font-semibold text-[#000000] sm:text-[32px]">{heading}</h2>

                <Link
                    href="/news"
                    className="flex items-center justify-center gap-3 text-xs sm:text-base font-medium text-[#DB1A21] hover:text-rose-600"
                >
                    {viewAllLabel}
                    <img src={arrowRightRed} alt="Arrow Right" className="w-3" />
                </Link>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post, index) => (
                    <NewsCard key={index} post={post} />
                ))}
            </div>
        </section>
    );
}

LatestNewsSection.propTypes = {
    posts: PropTypes.arrayOf(
        PropTypes.shape({
            image: PropTypes.string.isRequired,
            title: PropTypes.string.isRequired,
            excerpt: PropTypes.string,
            category: PropTypes.string,
            date: PropTypes.string,
            href: PropTypes.string,
        })
    ),
};
