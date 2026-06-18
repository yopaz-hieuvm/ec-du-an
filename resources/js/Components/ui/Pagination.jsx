import { Link } from "@inertiajs/react";
import ChevronLeft from "@/assets/icons/chevron-left.svg";
import ChevronRight from "@/assets/icons/chevron-right.svg";
import { useI18n } from "@/Contexts/I18nContext";

const sanitizeLabel = (label = "") =>
    label
        .replace(/<[^>]+>/g, "")
        .replace(/&laquo;|&lsaquo;/gi, "«")
        .replace(/&raquo;|&rsaquo;/gi, "»")
        .replace(/&hellip;/gi, "…")
        .replace(/&nbsp;/gi, " ")
        .trim();

const generateSmartPaginationLinks = (allLinks, currentPage, lastPage) => {
    const pageLinks = allLinks.slice(1, -1);

    if (lastPage <= 7) {
        return pageLinks;
    }

    const result = [];
    result.push(pageLinks[0]);

    if (currentPage <= 4) {
        for (let i = 1; i < 5; i++) {
            result.push(pageLinks[i]);
        }
        result.push({ label: "...", url: null, active: false, isEllipsis: true });
        result.push(pageLinks[pageLinks.length - 1]);
    } else if (currentPage >= lastPage - 3) {
        result.push({ label: "...", url: null, active: false, isEllipsis: true });
        for (let i = pageLinks.length - 5; i < pageLinks.length; i++) {
            result.push(pageLinks[i]);
        }
    } else {
        result.push({ label: "...", url: null, active: false, isEllipsis: true });

        const currentIndex = currentPage - 1;
        for (let i = currentIndex - 1; i <= currentIndex + 1; i++) {
            result.push(pageLinks[i]);
        }

        result.push({ label: "...", url: null, active: false, isEllipsis: true });
        result.push(pageLinks[pageLinks.length - 1]);
    }

    return result;
};

const Pagination = ({ links = [], meta = {}, scrollToTop = true, ariaLabel = "Pagination" }) => {
    const { t } = useI18n();

    const currentPage = meta.current_page ?? 1;
    const lastPage = meta.last_page ?? 1;

    const prevLabel = t("catalog.pagination.previous", "Previous page");
    const nextLabel = t("catalog.pagination.next", "Next page");

    const handleScrollToTop = () => {
        if (scrollToTop && typeof window !== "undefined") {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    };

    if (!links || links.length === 0) {
        return null;
    }

    const smartPageLinks = generateSmartPaginationLinks(links, currentPage, lastPage);

    const prevLink = links[0];
    const nextLink = links[links.length - 1];
    const isPrevDisabled = !prevLink?.url;
    const isNextDisabled = !nextLink?.url;

    const arrowBaseClasses =
        "flex h-[36px] w-[36px] items-center justify-center rounded-full border text-gray-500 transition";
    const disabledClasses = "border-transparent bg-gray-100 text-gray-400 cursor-not-allowed";
    const enabledClasses = "border-gray-200 bg-white hover:border-[#DB1A21] hover:text-[#DB1A21]";

    return (
        <nav className="hidden items-center justify-center gap-2 md:flex" aria-label={ariaLabel}>
            {isPrevDisabled ? (
                <span className={`${arrowBaseClasses} ${disabledClasses}`} aria-disabled="true">
                    <img
                        src={ChevronLeft}
                        alt={prevLabel}
                        className="invert-[70%] brightness-[90%]"
                    />
                </span>
            ) : (
                <Link
                    href={prevLink.url}
                    preserveScroll
                    preserveState
                    onClick={handleScrollToTop}
                    className={`${arrowBaseClasses} ${enabledClasses}`}
                    aria-label={prevLabel}
                >
                    <img
                        src={ChevronLeft}
                        alt={prevLabel}
                        className="invert-[0%] brightness-[0%]"
                    />
                </Link>
            )}

            {smartPageLinks.map((link, index) => {
                const labelText = link.isEllipsis ? "..." : sanitizeLabel(link.label);
                const isEllipsis = link.isEllipsis || labelText === "…" || labelText === "...";
                const isActive = link.active;
                const isDisabled = !link.url;

                if (isEllipsis) {
                    return (
                        <span
                            key={`ellipsis-${index}`}
                            className="px-2 text-sm font-medium text-gray-400"
                        >
                            ...
                        </span>
                    );
                }

                const numberClasses = [
                    "flex h-[36px] w-[36px] items-center justify-center rounded-full text-[16px] transition",
                    isActive ? "bg-[#DB1A21] text-white" : "text-gray-600 hover:text-[#DB1A21]",
                ].join(" ");

                if (isActive || isDisabled) {
                    return (
                        <span
                            key={`page-${labelText}-${index}`}
                            className={numberClasses}
                            aria-current={isActive ? "page" : undefined}
                        >
                            {labelText}
                        </span>
                    );
                }

                return (
                    <Link
                        key={`page-${labelText}-${index}`}
                        href={link.url}
                        preserveScroll
                        onClick={handleScrollToTop}
                        className={numberClasses}
                    >
                        {labelText}
                    </Link>
                );
            })}

            {isNextDisabled ? (
                <span className={`${arrowBaseClasses} ${disabledClasses}`} aria-disabled="true">
                    <img
                        src={ChevronRight}
                        alt={nextLabel}
                        className="invert-[70%] brightness-[90%]"
                    />
                </span>
            ) : (
                <Link
                    href={nextLink.url}
                    preserveScroll
                    preserveState
                    onClick={handleScrollToTop}
                    className={`${arrowBaseClasses} ${enabledClasses}`}
                    aria-label={nextLabel}
                >
                    <img
                        src={ChevronRight}
                        alt={nextLabel}
                        className="invert-[0%] brightness-[0%]"
                    />
                </Link>
            )}
        </nav>
    );
};

export default Pagination;
