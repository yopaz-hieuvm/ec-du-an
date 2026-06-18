import { useI18n } from "@/Contexts/I18nContext";

const TopCategoriesArrowButton = ({ direction, onClick, disabled }) => {
    const { t } = useI18n();
    const isNext = direction === "next";
    const ariaLabel = t(`topCategories.actions.${isNext ? "next" : "previous"}`, {
        fallback: isNext ? "Next categories" : "Previous categories",
    });

    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="inline-flex h-[45px] w-[45px] items-center justify-center rounded-full border border-gray-200 bg-white text-gray-600 shadow-sm transition-colors duration-200 hover:border-rose-400 hover:text-rose-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:border-gray-100 disabled:text-gray-300"
            aria-label={ariaLabel}
        >
            {isNext ? (
                <svg
                    width="17"
                    height="14"
                    viewBox="0 0 17 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                    className="h-[14px] w-[17px]"
                >
                    <path
                        d="M15.75 6.77344H0.75"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M9.69922 0.75L15.7492 6.774L9.69922 12.799"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            ) : (
                <svg
                    width="17"
                    height="14"
                    viewBox="0 0 17 14"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden
                    className="h-[14px] w-[17px]"
                >
                    <path
                        d="M0.75 6.77344H15.75"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M6.80078 0.75L0.750781 6.774L6.80078 12.799"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            )}
        </button>
    );
};

export default TopCategoriesArrowButton;
