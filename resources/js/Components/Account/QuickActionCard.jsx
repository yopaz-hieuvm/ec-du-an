import { Link } from "@inertiajs/react";

export default function QuickActionCard({
    title,
    description,
    actionLabel,
    href,
    icon,
    bgClass,
    buttonClass,
    iconClass,
}) {
    return (
        <div className={`h-full rounded-[10px] px-5 py-[30px] ${bgClass}`}>
            <div className="flex h-full flex-col items-center gap-4 text-center">
                <div
                    className={`flex h-[44px] w-[44px] items-center justify-center rounded-full ${iconClass}`}
                >
                    {icon}
                </div>

                <h3 className="text-base font-semibold text-gray-900">{title}</h3>
                <p className="text-sm text-gray-900">{description}</p>

                <Link
                    href={href}
                    className={`mt-auto inline-flex items-center gap-2 rounded-full px-5 py-2 text-sm font-semibold transition ${buttonClass}`}
                >
                    {actionLabel}
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M5 12h14" />
                        <path d="M13 6l6 6-6 6" />
                    </svg>
                </Link>
            </div>
        </div>
    );
}
