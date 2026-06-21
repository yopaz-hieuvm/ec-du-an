import { useEffect, useMemo, useRef, useState } from "react";

import { useI18n } from "@/Contexts/I18nContext";

const buildSlides = (banner) => {
    if (!banner || !Array.isArray(banner.items)) {
        return [];
    }

    return banner.items.map((item, index) => ({
        id: item.id ?? index,
        image: item.image_url || "https://placehold.co/1920x640?text=Banner",
        link: item.link_url,
        openInNewTab: Boolean(item.open_in_new_tab),
        title: item.title,
        subtitle: item.subtitle,
    }));
};

const ArrowButton = ({ direction, onClick, disabled }) => {
    const { t } = useI18n();
    const isNext = direction === "next";
    const ariaLabel = t(`topCategories.actions.${isNext ? "next" : "previous"}`, {
        fallback: isNext ? "Next categories" : "Previous categories",
    });

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="
                group inline-flex h-[45px] w-[45px] items-center justify-center
                rounded-full bg-[#FFFFFF80] text-gray-600
                shadow-sm transition-colors duration-200
                hover:text-white
                disabled:cursor-not-allowed disabled:text-gray-300
            "
            aria-label={ariaLabel}
        >
            {isNext ? (
                <svg
                    width="17"
                    height="14"
                    viewBox="0 0 17 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                    className="h-[14px] w-[17px] transition-colors duration-200"
                >
                    <path
                        d="M15.75 6.77344H0.75"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="group-hover:stroke-white"
                    />
                    <path
                        d="M9.69922 0.75L15.7492 6.774L9.69922 12.799"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="group-hover:stroke-white"
                    />
                </svg>
            ) : (
                <svg
                    width="17"
                    height="14"
                    viewBox="0 0 17 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                    className="h-[14px] w-[17px] transition-colors duration-200"
                >
                    <path
                        d="M0.75 6.77344H15.75"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="group-hover:stroke-white"
                    />
                    <path
                        d="M6.80078 0.75L0.750781 6.774L6.80078 12.799"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="group-hover:stroke-white"
                    />
                </svg>
            )}
        </button>
    );
};

export default function HeroCarousel({ banner }) {
    const slides = useMemo(() => buildSlides(banner), [banner]);
    const [activeIndex, setActiveIndex] = useState(0);
    const [dragOffset, setDragOffset] = useState(0);
    const [touchStartX, setTouchStartX] = useState(null);
    const containerRef = useRef(null);
    const [containerWidth, setContainerWidth] = useState(0);

    const swipeThreshold = 50;

    useEffect(() => {
        if (slides.length < 2) return undefined;

        const timer = setInterval(() => {
            setActiveIndex((previous) => (previous + 1 === slides.length ? 0 : previous + 1));
        }, 6000);

        return () => clearInterval(timer);
    }, [slides.length]);

    useEffect(() => {
        setActiveIndex(0);
    }, [slides.length]);

    useEffect(() => {
        const updateWidth = () => {
            if (containerRef.current) {
                setContainerWidth(containerRef.current.offsetWidth);
            }
        };
        updateWidth();
        window.addEventListener("resize", updateWidth);
        return () => window.removeEventListener("resize", updateWidth);
    }, []);

    const goTo = (value) => {
        if (!slides.length) return;

        if (value === "prev") {
            setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
        } else if (value === "next") {
            setActiveIndex((prev) => (prev + 1) % slides.length);
        } else {
            setActiveIndex(value);
        }
    };

    const onTouchStart = (e) => {
        if (!slides.length) return;

        setTouchStartX(e.touches[0].clientX);
        setDragOffset(0);
    };

    const onTouchMove = (e) => {
        if (touchStartX === null || slides.length <= 1) return;

        const currentX = e.touches[0].clientX;
        let offset = currentX - touchStartX;

        if (activeIndex === 0 && offset > 0) offset = 0;

        if (activeIndex === slides.length - 1 && offset < 0) offset = 0;

        setDragOffset(offset);
    };

    const onTouchEnd = () => {
        if (dragOffset === 0 || slides.length <= 1) return;

        if (dragOffset < -swipeThreshold) {
            goTo("next");
        } else if (dragOffset > swipeThreshold) {
            goTo("prev");
        }

        setTouchStartX(null);
        setDragOffset(0);
    };

    const offsetPercent = containerWidth && slides.length ? (dragOffset / containerWidth) * 100 : 0;

    if (!slides.length) {
        return null;
    }

    return (
        <section className="relative overflow-hidden bg-black">
            <div
                ref={containerRef}
                className="relative aspect-[1920/640] mx-auto w-full overflow-hidden sm:max-w-none sm:h-auto"
                onTouchStart={onTouchStart}
                onTouchMove={onTouchMove}
                onTouchEnd={onTouchEnd}
            >
                <div
                    className="flex h-full transition-transform duration-300 ease-out"
                    style={{
                        transform: `translateX(calc(-${activeIndex * 100}% + ${offsetPercent}%))`,
                    }}
                >
                    {slides.map((slide, index) => {
                        const linkLabel =
                            slide.title || slide.subtitle || `Go to hero slide ${index + 1}`;

                        return (
                            <div
                                key={slide.id ?? index}
                                className="relative h-full w-full shrink-0 grow-0 basis-full"
                                aria-hidden={index !== activeIndex}
                            >
                                <a
                                    href={slide.link || "#"}
                                    target={slide.openInNewTab ? "_blank" : undefined}
                                    rel={slide.openInNewTab ? "noopener noreferrer" : undefined}
                                    className="block h-full w-full"
                                    aria-label={linkLabel}
                                >
                                    <img
                                        src={slide.image}
                                        alt={
                                            slide.title ||
                                            slide.subtitle ||
                                            `Hero slide ${index + 1}`
                                        }
                                        className="h-full w-full object-cover"
                                        loading={index === 0 ? "eager" : "lazy"}
                                        decoding={index === 0 ? "sync" : "async"}
                                        fetchPriority={index === 0 ? "high" : "low"}
                                    />
                                </a>
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="absolute left-0 right-0 z-29 flex items-center justify-center gap-1 sm:gap-2 bottom-2 lg:bottom-6">
                {slides.map((slide, index) => (
                    <button
                        key={slide.id}
                        type="button"
                        onClick={() => goTo(index)}
                        className={`
                            h-[4px] w-[4px] rounded-full transition
                            sm:h-2.5 sm:w-2.5
                            ${
                                index === activeIndex
                                    ? "bg-white sm:bg-[#FF7875]"
                                    : "bg-white opacity-30 sm:bg-[#FF7875] sm:opacity-30"
                            }
                        `}
                        aria-label={`Xem slide ${index + 1}`}
                        aria-current={index === activeIndex}
                    />
                ))}
            </div>
            <div className="pointer-events-none absolute left-[60px] top-1/2 hidden -translate-y-1/2 xl:block z-30">
                <div className="pointer-events-auto">
                    <ArrowButton
                        direction="prev"
                        onClick={() => goTo("prev")}
                        disabled={slides.length <= 1}
                    />
                </div>
            </div>
            <div className="pointer-events-none absolute right-[60px] top-1/2 hidden -translate-y-1/2 xl:block z-30">
                <div className="pointer-events-auto">
                    <ArrowButton
                        direction="next"
                        onClick={() => goTo("next")}
                        disabled={slides.length <= 1}
                    />
                </div>
            </div>
        </section>
    );
}
