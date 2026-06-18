import arrowRightRed from "@/assets/icons/arrow-right-red.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function ViewAllButton({ label, onClick, className = "" }) {
    const { t } = useI18n();
    const resolvedLabel = label ?? t("common.viewAll", "View All");
    return (
        <button
            type="button"
            onClick={onClick}
            className={`group flex items-center gap-2 text-[12px] lg:text-[16px] text-primary transition-colors duration-200 hover:text-secondary ${className}`}
        >
            {resolvedLabel}
            <img
                src={arrowRightRed}
                alt="arrow right"
                className="inline-block ml-2 h-4 w-4 lg:ml-3 lg:h-auto lg:w-auto transition duration-200 brightness-100 group-hover:brightness-90"
            />
        </button>
    );
}
