import basketIcon from "@/assets/icons/basket.svg";

const Icon = ({ name, className }) => {
    const resolvedClassName =
        name === "bag" ? (className ?? "w-7 h-7") : (className ?? "h-5 w-5 text-gray-700");

    if (name === "refresh") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 12a9 9 0 0115.3-6.364L21 8" />
                <path d="M21 3v5h-5" />
                <path d="M21 12a9 9 0 01-15.3 6.364L3 16" />
                <path d="M3 21v-5h5" />
            </svg>
        );
    }

    if (name === "heart") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 10-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
            </svg>
        );
    }

    if (name === "bag") {
        return <img src={basketIcon} alt="Basket" className={resolvedClassName} loading="lazy" />;
    }

    if (name === "grid") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M4 4h6v6H4zM14 4h6v6h-6zM14 14h6v6h-6zM4 14h6v6H4z" />
            </svg>
        );
    }

    if (name === "computer") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="3" y="4" width="18" height="12" rx="2" />
                <path d="M4 16h16" />
                <path d="M8 20h8" />
            </svg>
        );
    }

    if (name === "chip") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="7" y="7" width="10" height="10" rx="2" />
                <path d="M10 2v3" />
                <path d="M14 2v3" />
                <path d="M10 19v3" />
                <path d="M14 19v3" />
                <path d="M2 10h3" />
                <path d="M2 14h3" />
                <path d="M19 10h3" />
                <path d="M19 14h3" />
            </svg>
        );
    }

    if (name === "gift") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M20 12v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8" />
                <path d="M2 7h20" />
                <path d="M12 22V7" />
                <path d="M12 7A3 3 0 119 4c0 1.657 3 3 3 3z" />
                <path d="M12 7a3 3 0 103-3c0 1.657-3 3-3 3z" />
            </svg>
        );
    }

    if (name === "smartphone") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="7" y="2" width="10" height="20" rx="2" />
                <path d="M12 18h.01" />
            </svg>
        );
    }

    if (name === "cook") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 10h18" />
                <path d="M5 10v6a5 5 0 005 5h4a5 5 0 005-5v-6" />
                <path d="M12 3a3 3 0 013 3H9a3 3 0 013-3z" />
                <path d="M8 3h8" />
            </svg>
        );
    }

    if (name === "camera") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M3 7h4l2-3h6l2 3h4a2 2 0 012 2v9a2 2 0 01-2 2H3a2 2 0 01-2-2V9a2 2 0 012-2z" />
                <circle cx="12" cy="13" r="4" />
            </svg>
        );
    }

    if (name === "tv") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="2" y="5" width="20" height="12" rx="2" />
                <path d="M8 21h8" />
                <path d="M12 17v4" />
            </svg>
        );
    }

    if (name === "watch") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <rect x="8" y="6" width="8" height="12" rx="4" />
                <path d="M12 2v2" />
                <path d="M12 20v2" />
                <path d="M12 10v4" />
            </svg>
        );
    }

    if (name === "sport") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M6 10v4" />
                <path d="M18 10v4" />
                <rect x="2" y="9" width="4" height="6" rx="1" />
                <rect x="18" y="9" width="4" height="6" rx="1" />
                <path d="M8 12h8" />
            </svg>
        );
    }

    if (name === "beauty") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M9 3a3 3 0 016 0c0 3-3 5-3 5s-3-2-3-5z" />
                <path d="M12 8v13" />
                <path d="M8 21h8" />
            </svg>
        );
    }

    if (name === "phone") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.86 19.86 0 01-8.63-3.07 19.5 19.5 0 01-6-6A19.86 19.86 0 012.08 4.18 2 2 0 014.06 2h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.24-1.24a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z" />
            </svg>
        );
    }

    if (name === "menu") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <path d="M4 6h16" />
                <path d="M4 12h16" />
                <path d="M4 18h16" />
            </svg>
        );
    }

    if (name === "user") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 18 18"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M9 10.8C13.968 10.8 18 12.684 18 15V18H0V15C0 12.684 4.032 10.8 9 10.8ZM16.8 15C16.8 13.344 13.308 12 9 12C4.692 12 1.2 13.344 1.2 15V16.8H16.8V15ZM9 0C10.1139 0 11.1822 0.442499 11.9698 1.23015C12.7575 2.0178 13.2 3.08609 13.2 4.2C13.2 5.31391 12.7575 6.3822 11.9698 7.16985C11.1822 7.9575 10.1139 8.4 9 8.4C7.88609 8.4 6.8178 7.9575 6.03015 7.16985C5.2425 6.3822 4.8 5.31391 4.8 4.2C4.8 3.08609 5.2425 2.0178 6.03015 1.23015C6.8178 0.442499 7.88609 0 9 0ZM9 1.2C8.20435 1.2 7.44129 1.51607 6.87868 2.07868C6.31607 2.64129 6 3.40435 6 4.2C6 4.99565 6.31607 5.75871 6.87868 6.32132C7.44129 6.88393 8.20435 7.2 9 7.2C9.79565 7.2 10.5587 6.88393 11.1213 6.32132C11.6839 5.75871 12 4.99565 12 4.2C12 3.40435 11.6839 2.64129 11.1213 2.07868C10.5587 1.51607 9.79565 1.2 9 1.2Z"
                    fill="#1A1A1A"
                />
            </svg>
        );
    }

    if (name === "chevron") {
        return (
            <svg className={resolvedClassName} viewBox="0 0 20 20" fill="currentColor">
                <path
                    fillRule="evenodd"
                    d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z"
                    clipRule="evenodd"
                />
            </svg>
        );
    }

    if (name === "chevron-right") {
        return (
            <svg className={resolvedClassName} viewBox="0 0 20 20" fill="currentColor">
                <path
                    fillRule="evenodd"
                    d="M7.21 5.23a.75.75 0 011.06-.02l4.24 4.24a.75.75 0 010 1.06l-4.24 4.24a.75.75 0 11-1.06-1.06L10.44 10 7.21 6.29a.75.75 0 01-.02-1.06z"
                    clipRule="evenodd"
                />
            </svg>
        );
    }

    if (name === "info") {
        return (
            <svg
                className={resolvedClassName}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
            >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4" />
                <path d="M12 8h.01" />
            </svg>
        );
    }

    return null;
};

export default Icon;
