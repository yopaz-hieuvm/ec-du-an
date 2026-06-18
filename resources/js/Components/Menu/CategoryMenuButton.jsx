import fluent from "@/assets/icons/fluent.svg";
import navLink from "@/assets/icons/nav-link.svg";

export default function CategoryMenuButton({ label, isOpen, onClick, onMouseEnter, onMouseLeave }) {
    return (
        <button
            type="button"
            className="w-full lg:w-[276px] flex justify-between items-center bg-primary px-5 py-4 text-[14px] font-[500] text-white  hover:bg-secondary rounded-[6px]"
            onMouseEnter={onMouseEnter}
            onMouseLeave={onMouseLeave}
            onClick={onClick}
            aria-expanded={isOpen}
            aria-haspopup="true"
        >
            <div className="flex items-center justify-center gap-3">
                <span className="inline-flex h-6 w-6 items-center justify-center">
                    <img src={fluent} alt={label} className="h-6 w-6" />
                </span>
                {label}
            </div>

            <img
                src={navLink}
                alt="navLink"
                className={`h-4 w-4 transition-all ${isOpen ? "rotate-180 lg:rotate-0" : ""}`}
            />
        </button>
    );
}
