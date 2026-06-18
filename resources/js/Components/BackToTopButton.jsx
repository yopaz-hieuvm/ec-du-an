import { useEffect, useState } from "react";

export default function BackToTopButton() {
    const [isVisible, setIsVisible] = useState(false);
    const [isStickyBarVisible, setIsStickyBarVisible] = useState(false);

    useEffect(() => {
        const handleScroll = () => {
            setIsVisible(window.scrollY > 200);
        };

        handleScroll();
        window.addEventListener("scroll", handleScroll, { passive: true });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    useEffect(() => {
        const handleStickyVisibility = (event) => {
            setIsStickyBarVisible(Boolean(event?.detail));
        };

        window.addEventListener("product-sticky-visibility", handleStickyVisibility);

        return () => {
            window.removeEventListener("product-sticky-visibility", handleStickyVisibility);
        };
    }, []);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    return (
        <button
            type="button"
            aria-label="Back to top"
            onClick={scrollToTop}
            className={`fixed ${isStickyBarVisible ? "bottom-[120px]" : "bottom-6"} right-6 z-50 flex h-12 w-12 items-center justify-center rounded-full  bg-white text-[#820014] shadow-[0_0_14px_rgba(0,0,0,0.32)] transition-all duration-200 hover:border-secondary hover:bg-secondary hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-secondary ${
                isVisible ? "opacity-100" : "pointer-events-none translate-y-4 opacity-0"
            }`}
        >
            <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M12 19V6" />
                <path d="M5 12l7-7 7 7" />
            </svg>
        </button>
    );
}
