import { Link } from "@inertiajs/react";
import chevronRightIcon from "@/assets/icons/chevron-right.svg";

export default function AccountMenuItem({ icon, label, href, right, onClick, wrapperClassName }) {
    const content = (
        <div
            className={`flex items-center justify-between rounded-[6px] shadow-[0px_1px_4px_0px_#00000014] bg-white p-4 ${wrapperClassName}`}
        >
            <div className="flex items-center gap-3">
                <span className="text-[#DB1A21]">{icon}</span>
                <span className="text-sm font-normal text-[#4D4D4D]">{label}</span>
            </div>

            {right ?? (
                <span className="text-gray-400">
                    <img src={chevronRightIcon} alt="Chevron Right" />
                </span>
            )}
        </div>
    );

    if (onClick) {
        return (
            <button type="button" onClick={onClick} className="w-full text-left">
                {content}
            </button>
        );
    }

    return (
        <Link href={href} className="block">
            {content}
        </Link>
    );
}
