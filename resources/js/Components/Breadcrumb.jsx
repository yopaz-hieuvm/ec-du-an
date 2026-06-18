import { Link } from "@inertiajs/react";
import breadCumbIcon from "@/assets/icons/breadcumb.svg";

export default function Breadcrumb({
    items = [],
    separator = <img src={breadCumbIcon} alt="Breadcrumb" />,
    className = "",
}) {
    const trail = items.filter((item) => item && item.label);

    if (!trail.length) {
        return null;
    }

    return (
        <nav
            aria-label="Breadcrumb"
            className={`flex items-center text-sm text-gray-500 ${className}`}
        >
            <ol className="flex flex-wrap items-center gap-2">
                {trail.map((item, index) => {
                    const isLast = index === trail.length - 1;
                    return (
                        <li key={`${item.label}-${index}`}>
                            <div className="flex items-center gap-2">
                                {index > 0 && (
                                    <span aria-hidden="true" className="text-gray-300">
                                        {separator}
                                    </span>
                                )}
                                {item.href && !isLast ? (
                                    <Link
                                        href={item.href}
                                        className="transition hover:text-primary"
                                    >
                                        {item.label}
                                    </Link>
                                ) : (
                                    <span className="text-gray-900 font-medium">{item.label}</span>
                                )}
                            </div>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
