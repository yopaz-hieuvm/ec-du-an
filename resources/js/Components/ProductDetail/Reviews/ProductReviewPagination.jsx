import ChevronLeft from "@/assets/icons/chevron-left.svg";
import ChevronRight from "@/assets/icons/chevron-right.svg";

export default function ProductReviewPagination({
    prevLabel,
    nextLabel,
    canGoPrev,
    canGoNext,
    reviewPage,
    totalReviewPages,
    setReviewPage,
}) {
    if (totalReviewPages <= 1) {
        return null;
    }

    return (
        <nav
            className="flex items-center justify-center gap-2 pt-6"
            aria-label="Customer feedback pagination"
        >
            <button
                type="button"
                onClick={() => setReviewPage((prev) => Math.max(1, prev - 1))}
                disabled={!canGoPrev}
                className={`flex h-[36px] w-[36px] items-center justify-center rounded-full border text-gray-500 transition ${
                    canGoPrev
                        ? "border-gray-200 bg-white hover:border-[#DB1A21] hover:text-[#DB1A21]"
                        : "border-transparent bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
                aria-label={prevLabel}
            >
                <img
                    src={ChevronLeft}
                    alt={prevLabel}
                    className={
                        canGoPrev ? "invert-[0%] brightness-[0%]" : "invert-[70%] brightness-[90%]"
                    }
                />
            </button>
            {Array.from({ length: totalReviewPages }, (_, idx) => {
                const pageNumber = idx + 1;
                const isActive = pageNumber === reviewPage;
                const numberClasses = [
                    "flex h-[36px] w-[36px] items-center justify-center rounded-full text-[16px] transition",
                    isActive ? "bg-[#DB1A21] text-white" : "text-gray-600 hover:text-[#DB1A21]",
                ].join(" ");
                return (
                    <button
                        key={`review-page-${pageNumber}`}
                        type="button"
                        className={numberClasses}
                        aria-current={isActive ? "page" : undefined}
                        onClick={() => setReviewPage(pageNumber)}
                    >
                        {pageNumber}
                    </button>
                );
            })}
            <button
                type="button"
                onClick={() => setReviewPage((prev) => Math.min(totalReviewPages, prev + 1))}
                disabled={!canGoNext}
                className={`flex h-[36px] w-[36px] items-center justify-center rounded-full border text-gray-500 transition ${
                    canGoNext
                        ? "border-gray-200 bg-white hover:border-[#DB1A21] hover:text-[#DB1A21]"
                        : "border-transparent bg-gray-100 text-gray-400 cursor-not-allowed"
                }`}
                aria-label={nextLabel}
            >
                <img
                    src={ChevronRight}
                    alt={nextLabel}
                    className={
                        canGoNext ? "invert-[0%] brightness-[0%]" : "invert-[70%] brightness-[90%]"
                    }
                />
            </button>
        </nav>
    );
}
