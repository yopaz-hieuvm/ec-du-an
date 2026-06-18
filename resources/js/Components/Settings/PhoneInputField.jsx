import { useEffect, useRef, useState } from "react";
import chevronDown from "@/assets/icons/chevron-down.svg";
import { sanitizePhone } from "@/utils/phone";

export default function PhoneInputField({
    countries = [],
    value,
    defaultValue,
    onChange,
    onCountryChange,
    disabled = false,
    initialCountryCode,
    error,
}) {
    const [open, setOpen] = useState(false);
    const [selected, setSelected] = useState(() => {
        if (countries.length === 0) {
            return null;
        }

        if (initialCountryCode) {
            const match = countries.find(
                (c) => c.code === initialCountryCode || c.iso === initialCountryCode
            );
            if (match) {
                return match;
            }
        }

        return countries[0];
    });
    const wrapperRef = useRef(null);
    const onCountryChangeRef = useRef(onCountryChange);
    const hasError = Boolean(error);

    useEffect(() => {
        onCountryChangeRef.current = onCountryChange;
    }, [onCountryChange]);

    useEffect(() => {
        const handler = (e) => {
            if (!wrapperRef.current?.contains(e.target)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    useEffect(() => {
        if (!initialCountryCode || countries.length === 0) {
            return;
        }

        setSelected((current) => {
            if (
                current &&
                (current.code === initialCountryCode || current.iso === initialCountryCode)
            ) {
                return current;
            }

            return (
                countries.find(
                    (c) => c.code === initialCountryCode || c.iso === initialCountryCode
                ) ||
                current ||
                countries[0]
            );
        });
    }, [initialCountryCode, countries]);

    useEffect(() => {
        if (selected) {
            onCountryChangeRef.current?.(selected);
        }
    }, [selected]);

    const selectCountry = (country) => {
        setSelected(country);
        setOpen(false);
    };

    if (!selected) return null;

    return (
        <div className="space-y-1">
            <div
                ref={wrapperRef}
                className={`
                relative flex w-full items-center overflow-hidden
                rounded-[6px] border
                transition-colors
                ${
                    hasError
                        ? "border-red-500 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500/60"
                        : "border-gray-200 focus-within:border-[#52C41A] focus-within:ring-1 focus-within:ring-[#52C41A]"
                }
                ${disabled ? "bg-gray-100" : "bg-white"}
            `}
            >
                <button
                    type="button"
                    disabled={disabled}
                    onClick={() => setOpen((v) => !v)}
                    className={`
                    flex items-center gap-2 px-3 py-3
                   bg-[#F2F2F2] text-sm min-w-[110px]
                   hover:bg-[#E6E6E6]
                    ${disabled ? "cursor-not-allowed opacity-60" : "hover:bg-gray-200"}
                `}
                >
                    <img src={selected.flag} alt={selected.name} className="h-4 w-6 object-cover" />
                    <span className="text-sm text-gray-800">{selected.code}</span>
                    <img src={chevronDown} alt="" className="h-3 w-3 opacity-60" />
                </button>

                <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    value={value}
                    defaultValue={defaultValue}
                    onChange={(e) => onChange?.(sanitizePhone(e.target.value))}
                    disabled={disabled}
                    placeholder=""
                    className={`
                    w-full px-4 py-3 text-sm
                    outline-none border-none ring-0
                    caret-gray-900
                    ${disabled ? "bg-gray-100 text-gray-500 caret-gray-500" : "bg-white text-gray-900"}
                `}
                />

                {open && !disabled && (
                    <div
                        className="
                    absolute left-0 top-full z-20 mt-1
                    w-[220px] rounded-md border border-gray-200
                    bg-white shadow-lg
                "
                    >
                        {countries.map((c) => (
                            <button
                                key={c.iso}
                                type="button"
                                onClick={() => selectCountry(c)}
                                className="
                                flex w-full items-center gap-3 px-3 py-2 text-sm
                                hover:bg-gray-100
                            "
                            >
                                <img src={c.flag} alt={c.name} className="h-4 w-6" />
                                <span className="flex-1 text-left">{c.name}</span>
                                <span className="text-gray-500">{c.code}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {error && <p className="text-xs text-red-600">{error}</p>}
        </div>
    );
}
