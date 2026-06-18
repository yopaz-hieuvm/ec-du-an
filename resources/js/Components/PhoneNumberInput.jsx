import { useEffect, useRef, useState } from "react";
import { sanitizePhone } from "@/utils/phone";

export default function PhoneNumberInput({
    id,
    label,
    value,
    onChange,
    countryCode,
    onCountryChange,
    countries,
    error,
    required = false,
}) {
    const [isOpen, setIsOpen] = useState(false);
    const wrapperRef = useRef(null);
    useEffect(() => {
        if (!isOpen) return;
        const handleClick = (event) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClick);
        return () => document.removeEventListener("mousedown", handleClick);
    }, [isOpen]);

    const selectedCountry =
        countries.find((country) => country.code === countryCode) ?? countries[0];

    const handleCountryChange = (country) => {
        onCountryChange?.(country.code);
        setIsOpen(false);
    };

    const renderFlag = (flagValue, altLabel) => {
        if (typeof flagValue === "string" && flagValue.toLowerCase().includes(".svg")) {
            return (
                <img
                    src={flagValue}
                    alt={altLabel}
                    className="h-4 w-6 rounded-[2px] object-cover"
                />
            );
        }

        return (
            <span className="text-base" aria-hidden="true">
                {flagValue}
            </span>
        );
    };
    return (
        <div className="space-y-2 text-dark">
            <label htmlFor={id} className="text-[14px]">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>

            <div
                ref={wrapperRef}
                className={`relative flex items-stretch rounded-[6px] border ${
                    error
                        ? "border-[#F87171] focus-within:ring-red-100"
                        : "border-[#E6E6E6] focus-within:ring-[#52C41A]"
                } bg-white focus-within:ring-1`}
            >
                <button
                    type="button"
                    onClick={() => setIsOpen((open) => !open)}
                    className="flex items-center gap-2 rounded-[4px] bg-[#F2F2F2] px-[10px] text-[12px] text-dark"
                >
                    {renderFlag(selectedCountry.flag, selectedCountry.label)}
                    <span>{selectedCountry.code}</span>
                    <svg
                        className="h-4 w-4 text-[#666666]"
                        viewBox="0 0 20 20"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                        aria-hidden="true"
                    >
                        <path
                            d="M6 8l4 4 4-4"
                            stroke="currentColor"
                            strokeWidth="1.6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>
                </button>

                {isOpen && (
                    <div className="absolute left-3 top-[calc(100%+8px)] z-20 w-48 rounded-lg border border-[#E5E7EB] bg-white shadow-lg">
                        <ul className="max-h-56 overflow-y-auto py-2 text-sm text-dark">
                            {countries.map((country) => (
                                <li key={country.code}>
                                    <button
                                        type="button"
                                        className={`flex w-full items-center gap-2 px-3 py-2 text-left transition hover:bg-[#FDEDED] ${
                                            country.code === selectedCountry.code
                                                ? "bg-[#FFF5F5]"
                                                : ""
                                        }`}
                                        onClick={() => handleCountryChange(country)}
                                    >
                                        {renderFlag(country.flag, country.label)}
                                        <span>{country.label}</span>
                                        <span className="ml-auto text-gray-500">
                                            {country.code}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                <input
                    id={id}
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    placeholder=""
                    value={value}
                    onChange={(event) => onChange?.(sanitizePhone(event.target.value))}
                    required={required}
                    className="flex-1 border-0 bg-transparent text-[14px] text-dark placeholder:text-[#CCCCCC] py-3 !px-[10px] focus:ring-0"
                />
            </div>
            {error && <p className="text-sm text-[#DC2626]">{error}</p>}
        </div>
    );
}
