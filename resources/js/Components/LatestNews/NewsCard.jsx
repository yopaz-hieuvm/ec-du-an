import PropTypes from "prop-types";
import { Link } from "@inertiajs/react";
import tag from "@/assets/icons/tag.svg";
import datePicker from "@/assets/icons/date-picker.svg";
import { useI18n } from "@/Contexts/I18nContext";

function ArrowRight() {
    return (
        <svg
            width="11"
            height="10"
            viewBox="0 0 11 10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="transition-colors"
        >
            <path
                d="M9.97354 4.75H0.75"
                stroke="#B3B3B3"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:stroke-[#A8071A] transition-colors"
            />
            <path
                d="M6.26562 0.75L9.98724 4.74967L6.26562 8.75"
                stroke="#B3B3B3"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="group-hover:stroke-[#A8071A] transition-colors"
            />
        </svg>
    );
}

export default function NewsCard({ post, linkQuery = null }) {
    const { t } = useI18n();

    if (!post) return null;
    const baseHref = post.href ?? "#";
    const resolvedQuery =
        linkQuery && typeof linkQuery === "object"
            ? new URLSearchParams(linkQuery).toString()
            : typeof linkQuery === "string"
              ? linkQuery
              : "";
    const href = (() => {
        if (!resolvedQuery) return baseHref;
        const [path, existingQuery] = baseHref.split("?");
        const mergedQuery = existingQuery ? `${existingQuery}&${resolvedQuery}` : resolvedQuery;
        return `${path}?${mergedQuery}`;
    })();

    return (
        <article className="group overflow-hidden rounded-[10px] border border-[#EFEFEF] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-[0px_12px_20px_0px_#10182814]">
            <Link href={href} className="block">
                <img
                    src={post.image}
                    alt={post.title}
                    className="aspect-[4/3] w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                />
            </Link>

            <div className="flex flex-col gap-2 p-5">
                <div className="flex items-center gap-4 text-xs text-[#808080]">
                    {post.category ? (
                        <span className="flex items-center gap-1">
                            <img src={tag} alt="Tag" className="w-4 h-4" />
                            <span className="lg:text-sm text-[11.92px] font-normal">
                                {post.category}
                            </span>
                        </span>
                    ) : null}
                    {post.date ? (
                        <span className="flex items-center gap-1">
                            <img src={datePicker} alt="Date Picker" className="w-4 h-4" />
                            <span className="lg:text-sm text-[11.92px] font-normal">
                                {post.date}
                            </span>
                        </span>
                    ) : null}
                </div>

                <Link
                    href={href}
                    className="
                        line-clamp-2 text-base lg:text-lg font-medium text-[#101828]
                        transition-colors duration-200
                        group-hover:text-[#A8071A]
                    "
                >
                    {post.title}
                </Link>

                <Link
                    href={href}
                    className="
                        mt-2 uppercase inline-flex items-center gap-1 lg:text-xs text-[10px] font-normal text-[#808080]
                        border-b border-[#E6E6E6] pb-[2px] w-fit
                        transition-colors duration-200
                        group-hover:text-[#A8071A] group-hover:border-[#A8071A]
                    "
                >
                    <span>{t("common.continueReading")}</span>
                    <ArrowRight />
                </Link>
            </div>
        </article>
    );
}

NewsCard.propTypes = {
    post: PropTypes.shape({
        image: PropTypes.string.isRequired,
        title: PropTypes.string.isRequired,
        excerpt: PropTypes.string,
        category: PropTypes.string,
        date: PropTypes.string,
        href: PropTypes.string,
    }),
    linkQuery: PropTypes.oneOfType([PropTypes.string, PropTypes.object]),
};
