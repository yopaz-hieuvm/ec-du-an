import { useEffect, useRef, useState } from "react";
import ChevronDown from "@/assets/icons/chevron-down.svg";

export default function SubjectDropdown({
    options = [],
    value,
    onChange,
    placeholder = "Select a subject",
    hasError = false,
}) {
    const dropdownRef = useRef(null);
    const [isOpen, setIsOpen] = useState(false);

    const selectedOption = options.find((option) => option.value === value);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    const handleSelect = (event, nextValue) => {
        event.preventDefault();
        event.stopPropagation();
        onChange?.(nextValue);
        setIsOpen(false);
    };

    return (
        <div className="relative" ref={dropdownRef}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                aria-haspopup="listbox"
                aria-expanded={isOpen}
                className={[
                    "flex w-full items-center justify-between rounded-md border bg-white px-4 py-3 text-sm shadow-sm transition focus:outline-none focus:ring-2 focus:ring-[#DB1A21]/15",
                    hasError ? "border-[#DB1A21]" : "border-[#E6E6E6] focus:border-[#DB1A21]",
                    "pl-12 text-left",
                ].join(" ")}
            >
                <span className={selectedOption ? "text-[#1A1A1A]" : "text-[#CCCCCC]"}>
                    {selectedOption?.label ?? placeholder}
                </span>
                <img
                    src={ChevronDown}
                    alt="Toggle subject options"
                    className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
            </button>
            {isOpen ? (
                <div className="absolute left-0 right-0 z-30 mt-2 rounded-[10px] border border-gray-100 bg-white py-2 shadow-[0_12px_40px_rgba(0,0,0,0.12)]">
                    <ul role="listbox" className="max-h-64 overflow-auto py-1">
                        {options.map((option) => {
                            const isActive = option.value === selectedOption?.value;

                            return (
                                <button
                                    type="button"
                                    key={option.value}
                                    role="option"
                                    aria-selected={isActive}
                                    onMouseDown={(event) => event.preventDefault()}
                                    onClick={(event) => handleSelect(event, option.value)}
                                    className={[
                                        "block w-full px-4 py-2 text-left text-sm transition",
                                        isActive
                                            ? "font-medium text-[#A8071A] bg-[#FAFAFA]"
                                            : "text-[#4D4D4D] hover:text-[#A8071A] hover:bg-[#FAFAFA]",
                                    ].join(" ")}
                                >
                                    {option.label}
                                </button>
                            );
                        })}
                    </ul>
                </div>
            ) : null}
        </div>
    );
}
