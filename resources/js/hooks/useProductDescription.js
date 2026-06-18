import { useCallback, useEffect, useRef, useState } from "react";

const COLLAPSED_DESC_HEIGHT = 752;

export default function useProductDescription(product, activeTab) {
    const [isDescExpanded, setIsDescExpanded] = useState(false);
    const [descMaxHeight, setDescMaxHeight] = useState(COLLAPSED_DESC_HEIGHT);
    const [contentHeight, setContentHeight] = useState(0);
    const descContentRef = useRef(null);
    const descSectionRef = useRef(null);
    const wasExpandedRef = useRef(isDescExpanded);

    const measureDescriptionHeight = useCallback(() => {
        if (!descContentRef.current) {
            return;
        }

        const measuredHeight = descContentRef.current.scrollHeight;
        setContentHeight(measuredHeight);
        setDescMaxHeight(Math.max(measuredHeight, COLLAPSED_DESC_HEIGHT));
    }, []);

    useEffect(() => {
        measureDescriptionHeight();
    }, [product, activeTab, isDescExpanded, measureDescriptionHeight]);

    useEffect(() => {
        window.addEventListener("resize", measureDescriptionHeight);
        return () => {
            window.removeEventListener("resize", measureDescriptionHeight);
        };
    }, [measureDescriptionHeight]);

    useEffect(() => {
        const element = descContentRef.current;
        if (!element || typeof ResizeObserver === "undefined") {
            return;
        }

        // Recalculate when content size changes (e.g. images load in HTML).
        const observer = new ResizeObserver(() => {
            measureDescriptionHeight();
        });

        observer.observe(element);

        return () => observer.disconnect();
    }, [measureDescriptionHeight]);

    useEffect(() => {
        const wasExpanded = wasExpandedRef.current;
        if (
            wasExpanded &&
            !isDescExpanded &&
            descSectionRef.current &&
            typeof descSectionRef.current.scrollIntoView === "function"
        ) {
            descSectionRef.current.scrollIntoView({
                behavior: "smooth",
                block: "start",
            });
        }
        wasExpandedRef.current = isDescExpanded;
    }, [isDescExpanded]);

    const toggleDescription = useCallback(() => {
        setIsDescExpanded((prev) => !prev);
    }, []);

    return {
        descContentRef,
        descMaxHeight,
        contentHeight,
        descSectionRef,
        isDescExpanded,
        toggleDescription,
    };
}
