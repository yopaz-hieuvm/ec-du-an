import { useEffect, useMemo, useState, useRef } from "react";
import { useI18n } from "@/Contexts/I18nContext";
import CategoryCard from "@/Components/CategoryCard";
import ArrowButton from "@/Components/TopCategoriesArrowButton";
import DotIndicator from "@/Components/TopCategoriesDotIndicator";

const CARD_WIDTH = 200;
const CARD_GAP = 24;

const getItemsPerPage = (width) => (width >= 1280 ? 5 : 1);

export default function TopCategories({ categories = [] }) {
    const { t } = useI18n();
    const [itemsPerPage, setItemsPerPage] = useState(() =>
        typeof window === "undefined" ? 1 : getItemsPerPage(window.innerWidth)
    );
    const [page, setPage] = useState(0);
    const [visibleCount, setVisibleCount] = useState(1);

    const viewportRef = useRef(null);
    const cardRefs = useRef([]);

    useEffect(() => {
        if (typeof window === "undefined") {
            return undefined;
        }

        const handleResize = () => setItemsPerPage(getItemsPerPage(window.innerWidth));

        handleResize();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, []);

    const safeCategories = Array.isArray(categories) ? categories : [];
    const totalCards = safeCategories.length;
    const hasCategories = totalCards > 0;

    const totalPages = useMemo(
        () => Math.max(1, Math.ceil(hasCategories ? totalCards / itemsPerPage : 1)),
        [hasCategories, itemsPerPage, totalCards]
    );

    useEffect(() => {
        setPage((previous) => Math.min(previous, totalPages - 1));
    }, [totalPages]);

    const trackWidth = totalCards * CARD_WIDTH + Math.max(totalCards - 1, 0) * CARD_GAP;
    const baseViewportWidth = itemsPerPage * CARD_WIDTH + Math.max(itemsPerPage - 1, 0) * CARD_GAP;
    const showPeek = itemsPerPage >= 5 && totalCards > itemsPerPage;
    const peekExtra = CARD_GAP + CARD_WIDTH / 3;
    const desiredViewportWidth = showPeek
        ? Math.min(trackWidth, baseViewportWidth + peekExtra)
        : Math.min(trackWidth, baseViewportWidth);
    const isMobileViewport = itemsPerPage === 1;
    const viewportStyle = {
        width: "100%",
        maxWidth: isMobileViewport ? "100%" : `${desiredViewportWidth}px`,
    };

    const pageWidth = itemsPerPage * (CARD_WIDTH + CARD_GAP);
    const baseScrollableSpace = Math.max(0, trackWidth - desiredViewportWidth);
    const requiredExtra = showPeek
        ? Math.max(0, (totalPages - 1) * pageWidth - baseScrollableSpace)
        : 0;
    const maxOffset = baseScrollableSpace + requiredExtra;
    const translateX = Math.min(page * pageWidth, maxOffset);
    const trackStyle = isMobileViewport
        ? undefined
        : {
              transform: `translateX(-${translateX}px)`,
              transition: "transform 450ms cubic-bezier(0.22, 1, 0.36, 1)",
              willChange: "transform",
              paddingRight: `${requiredExtra}px`,
          };
    const viewportClassName = `mx-auto overflow-y-visible pb-4 pt-2 ${
        isMobileViewport
            ? "overflow-x-auto pl-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            : "overflow-x-hidden pl-1"
    }`;
    const trackClassName = `flex flex-nowrap bg-white ${isMobileViewport ? "gap-x-[24px]" : "gap-x-6"}`;

    const goTo = (direction) => {
        setPage((prev) => {
            if (direction === "next") {
                return Math.min(prev + 1, totalPages - 1);
            }

            return Math.max(prev - 1, 0);
        });
    };

    useEffect(() => {
        if (!viewportRef.current || !cardRefs.current[0]) return;

        const resize = () => {
            const viewportWidth = viewportRef.current.offsetWidth;
            const cardWidth = cardRefs.current[0].offsetWidth + CARD_GAP;
            const count = Math.floor(viewportWidth / cardWidth);
            setVisibleCount(Math.max(1, count));
        };

        resize();
        window.addEventListener("resize", resize);
        return () => window.removeEventListener("resize", resize);
    }, [totalCards]);

    const totalDots = Math.max(1, totalCards - visibleCount + 1);

    useEffect(() => {
        if (!viewportRef.current || !cardRefs.current[0]) return;

        const el = viewportRef.current;

        const handleScroll = () => {
            const cardWidth = cardRefs.current[0].offsetWidth + CARD_GAP;
            const newPage = Math.round(el.scrollLeft / cardWidth);
            setPage(newPage);
        };

        el.addEventListener("scroll", handleScroll, { passive: true });
        return () => el.removeEventListener("scroll", handleScroll);
    }, []);

    const handleDotClick = (targetPage) => {
        if (!viewportRef.current || !cardRefs.current[0]) return;

        const cardWidth = cardRefs.current[0].offsetWidth + CARD_GAP;

        viewportRef.current.scrollTo({
            left: targetPage * cardWidth,
            behavior: "smooth",
        });

        setPage(targetPage);
    };

    return (
        <section className="lg:py-12">
            <div className="mx-auto max-w-[1320px] px-4">
                <div className="flex flex-col items-center">
                    <h2 className="flex items-center justify-center text-center font-sans text-[18px] font-semibold leading-[150%] text-dark lg:h-[45px]  lg:text-[32px] lg:leading-[140%]">
                        {t("topCategories.title")}
                    </h2>
                    <div className="mt-[10px] flex items-center justify-center gap-1 lg:mt-3">
                        <span className="h-1 w-3 bg-rose-200" />
                        <span className="h-1 w-10 bg-rose-500" />
                        <span className="h-1 w-3 bg-rose-200" />
                    </div>
                </div>

                <div className="relative mt-[20px] lg:mt-10">
                    <div ref={viewportRef} className={viewportClassName} style={viewportStyle}>
                        {hasCategories ? (
                            <div className={trackClassName} style={trackStyle}>
                                {safeCategories.map((category, index) => {
                                    const emphasize = Boolean(category.is_featured);
                                    return (
                                        <CategoryCard
                                            key={
                                                category.id ??
                                                category.slug ??
                                                category.name ??
                                                index
                                            }
                                            ref={(el) => (cardRefs.current[index] = el)}
                                            category={category}
                                            emphasize={emphasize}
                                        />
                                    );
                                })}
                            </div>
                        ) : (
                            <p className="rounded-2xl border border-dashed border-rose-200 bg-rose-50/40 p-8 text-center text-sm text-rose-500">
                                {t("topCategories.emptyState")}
                            </p>
                        )}
                    </div>

                    <div className="pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 xl:block">
                        <div className="pointer-events-auto">
                            <ArrowButton
                                direction="prev"
                                onClick={() => goTo("prev")}
                                disabled={page === 0 || !hasCategories || totalPages <= 1}
                            />
                        </div>
                    </div>

                    <div className="pointer-events-none absolute right-0 top-1/2 hidden -translate-y-1/2 xl:block">
                        <div className="pointer-events-auto">
                            <ArrowButton
                                direction="next"
                                onClick={() => goTo("next")}
                                disabled={
                                    page === totalPages - 1 || !hasCategories || totalPages <= 1
                                }
                            />
                        </div>
                    </div>

                    {isMobileViewport && (
                        <DotIndicator
                            total={totalDots}
                            current={page}
                            onDotClick={handleDotClick}
                        />
                    )}
                </div>
            </div>
        </section>
    );
}
