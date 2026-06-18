import payNow from "@/assets/icons/pay-now.svg";
import cancelOrder from "@/assets/icons/cancel.svg";
import reviewIcon from "@/assets/icons/review.svg";
import returnProcedure from "@/assets/icons/return.svg";
import buyAgain from "@/assets/icons/buy-again.svg";
import contactSeller from "@/assets/icons/contact.svg";
import trackOrder from "@/assets/icons/track-order.svg";
import check from "@/assets/icons/check.svg";
import starWhite from "@/assets/icons/star-white.svg";

const buttonVariants = {
    primary:
        "inline-flex items-center gap-2 rounded-full border border-transparent bg-[#006D75] px-4 py-2 text-sm text-white transition hover:bg-[#00575E]",
    outline:
        "inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-4 py-2 text-sm text-gray-700 transition hover:border-[#006D75] hover:text-[#006D75]",
    outlineDanger:
        "inline-flex items-center gap-2 rounded-full border border-rose-200 bg-primary px-4 py-2 text-sm text-white transition hover:bg-secondary",
    ghost: "inline-flex items-center gap-2 rounded-full border border-transparent bg-white px-4 py-2 text-sm text-gray-500 transition hover:bg-[#FFF0F0] hover:text-primary",
    highlight:
        "inline-flex items-center gap-2 rounded-full border border-transparent bg-[#FA8C16] px-4 py-2 text-sm text-white transition hover:bg-[#D97A13]",
    done: "inline-flex items-center gap-2 rounded-full border border-transparent bg-[#389E0D] px-4 py-2 text-sm text-white transition hover:bg-[#237804]",
    track: "inline-flex items-center gap-2 rounded-full border border-transparent bg-[#D4B106] px-4 py-2 text-sm text-white transition hover:bg-[#B7950B]",
};

const ICONS = {
    "Pay Now": <img src={payNow} className="h-4 w-4" />,
    "Cancel Order": <img src={cancelOrder} className="h-4 w-4" />,
    Review: <img src={reviewIcon} className="h-4 w-4" />,
    Rate: <img src={starWhite} className="h-4 w-4" />,
    "Return Product(s)": <img src={returnProcedure} className="h-4 w-4" />,
    "Buy Again": <img src={buyAgain} className="h-4 w-4" />,
    "Contact Seller": <img src={contactSeller} className="h-4 w-4" />,
    "Track Order": <img src={trackOrder} className="h-5 w-5" />,
    "Mark as Received": <img src={check} className="h-4 w-4" />,
};

export function OrderActionButton({
    label,
    variant = "outline",
    icon,
    iconKey,
    className = "",
    type = "button",
    ...props
}) {
    const resolvedVariant = buttonVariants[variant] ?? buttonVariants["outline"];
    const resolvedIcon = icon ?? ICONS[iconKey ?? label] ?? null;
    const composedClassName = [resolvedVariant, className].filter(Boolean).join(" ");

    return (
        <button type={type} className={`${composedClassName} whitespace-nowrap`} {...props}>
            {resolvedIcon && <span className="flex items-center">{resolvedIcon}</span>}
            {label}
        </button>
    );
}

export const ORDER_ACTION_VARIANTS = Object.keys(buttonVariants);
