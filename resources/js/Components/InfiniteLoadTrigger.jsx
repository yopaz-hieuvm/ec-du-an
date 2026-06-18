import { useEffect, useRef } from "react";

export default function InfiniteLoadTrigger({ disabled, onVisible, className = "" }) {
    const triggerRef = useRef(null);

    useEffect(() => {
        if (disabled) {
            return undefined;
        }

        const node = triggerRef.current;
        if (!node || typeof window === "undefined") {
            return undefined;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting && onVisible) {
                        onVisible();
                    }
                });
            },
            { rootMargin: "0px 0px 200px" }
        );

        observer.observe(node);

        return () => {
            observer.disconnect();
        };
    }, [disabled, onVisible]);

    return <div ref={triggerRef} className={className} aria-hidden="true" />;
}
