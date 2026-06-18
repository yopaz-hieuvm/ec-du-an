import hotDefault from "@/assets/icons/hot.svg";
import notoFireDefault from "@/assets/icons/noto_fire.svg";

export default function ProductHotBadge({
    badgeImage = hotDefault,
    badgeAlt = "hot",
    iconImage = notoFireDefault,
    iconAlt = "hot icon",
    label = "Hot",
    className = "",
    labelClassName = "",
    iconClassName = "",
}) {
    return (
        <span className={`relative inline-block ${className}`}>
            <img src={badgeImage} alt={badgeAlt} className="h-[35px] w-[70px]" />
            <span
                className={`absolute inset-0 flex items-center justify-center text-[12px] font-bold text-white pt-[6px] pb-[13px] -translate-x-2 ${labelClassName}`}
            >
                <img src={iconImage} alt={iconAlt} className={`mr-1 h-3 w-3 ${iconClassName}`} />
                {label}
            </span>
        </span>
    );
}
