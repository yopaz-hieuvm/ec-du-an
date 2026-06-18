import eyeIcon from "@/assets/icons/eye.svg";

export default function QuickViewButton({
    tooltipId = "quickview-tip",
    tooltipLabel = "Quick View",
    onClick,
    className = "",
    buttonClassName = "",
}) {
    return (
        <div className={`relative ${className}`}>
            <button
                type="button"
                aria-describedby={tooltipId}
                onClick={onClick}
                className={`peer flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white shadow-[0_4px_12px_rgba(15,23,42,0.18)] transition hover:bg-[#F6C6C8] sm:h-10 sm:w-10 ${buttonClassName}`}
            >
                <img src={eyeIcon} alt="view" className="h-5 w-5" />
            </button>
            <span
                id={tooltipId}
                role="tooltip"
                className="
                    pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2 whitespace-nowrap rounded-[2px] bg-black/75 px-2 py-1 text-xs font-medium text-white shadow
                    opacity-0 translate-x-1 scale-95 transition duration-200
                    peer-hover:translate-x-0 peer-hover:scale-100 peer-hover:opacity-100 peer-focus:translate-x-0 peer-focus:scale-100 peer-focus:opacity-100
                    after:absolute after:left-full after:top-1/2 after:-translate-y-1/2 after:border-4 after:border-transparent after:border-l-[rgba(0,0,0,0.75)]
                "
            >
                {tooltipLabel}
            </span>
        </div>
    );
}
