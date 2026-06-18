import { useEffect, useRef, useState } from "react";
import arrowUpIcon from "@/assets/icons/arrow-up.svg";
import arrowDownIcon from "@/assets/icons/arrow-down.svg";

export default function GallerySidebar({ gallery, productName, activeIndex, onSelect }) {
    const scrollRef = useRef(null);
    const [scrollState, setScrollState] = useState({
        canScrollUp: false,
        canScrollDown: false,
    });

    const updateScrollState = () => {
        const element = scrollRef.current;
        if (!element) {
            return;
        }
        const canScrollUp = element.scrollTop > 0;
        const canScrollDown = element.scrollHeight - element.clientHeight - element.scrollTop > 1;
        setScrollState({ canScrollUp, canScrollDown });
    };

    const scrollByDelta = (delta = 112) => {
        const element = scrollRef.current;
        if (!element) {
            return;
        }
        element.scrollBy({ top: delta, behavior: "smooth" });
    };

    useEffect(() => {
        updateScrollState();
        const element = scrollRef.current;
        if (!element) {
            return;
        }
        const handleScroll = () => updateScrollState();
        element.addEventListener("scroll", handleScroll);
        return () => {
            element.removeEventListener("scroll", handleScroll);
        };
    }, [gallery.length]);

    return (
        <div className="gallery relative hidden md:flex flex-col items-center gap-2 w-[90px] h-[584px] shrink-0 mr-1">
            <button
                type="button"
                onClick={() => scrollByDelta(-200)}
                disabled={!scrollState.canScrollUp}
                className="w-full flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed mb-[30px]"
                aria-label="Scroll gallery up"
            >
                <img src={arrowUpIcon} alt="" className="h-6 w-6" />
            </button>

            <div
                ref={scrollRef}
                className="flex flex-col gap-3 overflow-y-auto pr-1 scrollbar-hide flex-1 min-h-0 w-full"
            >
                {gallery.length ? (
                    gallery.map((image, index) => (
                        <button
                            type="button"
                            key={`gallery-thumb-${index}`}
                            onClick={() => onSelect(index)}
                            onMouseEnter={() => onSelect(index)}
                            className={`w-[90px] h-[90px] aspect-square overflow-hidden rounded-[6px] bg-gray-100 flex-none shrink-0 border transition ${
                                activeIndex === index ? "border-primary" : "border-transparent"
                            }`}
                        >
                            <img
                                src={image}
                                alt={`${productName ?? "Product"} ${index + 1}`}
                                className="h-full w-full object-cover aspect-square"
                            />
                        </button>
                    ))
                ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs text-gray-400">
                        No images
                    </div>
                )}
            </div>

            <button
                type="button"
                onClick={() => scrollByDelta(200)}
                disabled={!scrollState.canScrollDown}
                className="w-full flex items-center justify-center shrink-0 disabled:opacity-40 disabled:cursor-not-allowed mt-[8px]"
                aria-label="Scroll gallery down"
            >
                <img src={arrowDownIcon} alt="" className="h-6 w-6" />
            </button>
        </div>
    );
}
