import { useEffect, useRef, useState } from "react";

export default function useScrollReveal({
    threshold = 0.15,
    once = true,
    rootMargin = "0px",
} = {}) {
    const elementRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const node = elementRef.current;
        if (!node || typeof window === "undefined") {
            return undefined;
        }

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true);
                    if (once) {
                        observer.unobserve(entry.target);
                    }
                } else if (!once) {
                    setIsVisible(false);
                }
            },
            { threshold, rootMargin }
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
        };
    }, [once, rootMargin, threshold]);

    return { ref: elementRef, isVisible };
}
