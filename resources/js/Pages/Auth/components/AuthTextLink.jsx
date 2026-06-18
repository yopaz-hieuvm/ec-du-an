import { Link } from "@inertiajs/react";

const baseUnderlineClasses =
    "mt-1 h-px origin-left scale-x-0 rounded transition-transform duration-300 group-hover:scale-x-100";

export default function AuthTextLink({
    href = "#",
    children,
    className = "",
    underlineClassName = "bg-current",
    underlineWidthClass = "w-[70%]",
    ...props
}) {
    return (
        <Link
            href={href}
            className={`group inline-flex flex-col items-start leading-tight transition-colors duration-200 ${className}`}
            {...props}
        >
            <span>{children}</span>
            <span
                className={`${baseUnderlineClasses} ${underlineWidthClass} ${underlineClassName}`}
            />
        </Link>
    );
}
