import computer from "@/assets/icons/computer.svg";
import smartphone from "@/assets/icons/smartphone.svg";
import cook from "@/assets/icons/cook.svg";
import gift from "@/assets/icons/gift.svg";
import phone from "@/assets/icons/phone.svg";
import watch from "@/assets/icons/watch.svg";
import sport from "@/assets/icons/sport.svg";
import camera from "@/assets/icons/camera.svg";
import health from "@/assets/icons/health.svg";
import chevronRight from "@/assets/icons/chevron-right.svg";
import chevronDown from "@/assets/icons/chevron-down.svg";

const FILTER_820014 =
    "brightness(0) saturate(100%) invert(9%) sepia(61%) saturate(4207%) hue-rotate(341deg) brightness(93%) contrast(119%)";

export const icons = {
    computer,
    smartphone,
    cook,
    gift,
    phone,
    watch,
    sport,
    camera,
    health,
    "chevron-right": chevronRight,
    "chevron-down": chevronDown,
};

export const Icon = ({ name, className = "h-4 w-4", active = false }) => {
    const src = icons[name] || icons["computer"];
    return (
        <img
            src={src}
            alt={name}
            className={className}
            style={{ filter: active ? FILTER_820014 : undefined }}
        />
    );
};
