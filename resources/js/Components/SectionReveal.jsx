import useScrollReveal from "@/hooks/useScrollReveal";

export default function SectionReveal({
    children,
    className = "",
    as: Component = "div",
    delay = 0,
    threshold,
    once,
    rootMargin,
}) {
    const { ref, isVisible } = useScrollReveal({
        threshold,
        once,
        rootMargin,
    });

    return (
        <Component
            ref={ref}
            className={`transform-gpu transition-all duration-[300ms] ease-out ${
                isVisible ? "translate-y-0 opacity-100" : "translate-y-12 opacity-0 "
            } ${className}`}
            style={{
                transitionDelay: `${delay}ms`,
            }}
        >
            {children}
        </Component>
    );
}
