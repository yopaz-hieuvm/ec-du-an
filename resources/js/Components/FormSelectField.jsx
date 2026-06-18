import { useState, useEffect, useMemo } from "react";

export default function FormSelectField({
    label,
    options,
    placeholder,
    defaultValue,
    value,
    onChange,
    required = false,
    disabled = false,
    error,
}) {
    const [internalValue, setInternalValue] = useState(defaultValue ?? "");

    const normalizedOptions = useMemo(
        () =>
            (options ?? []).map((option) =>
                typeof option === "string"
                    ? { value: option, label: option }
                    : {
                          value: option.value,
                          label: option.label ?? option.value,
                      }
            ),
        [options]
    );

    useEffect(() => {
        if (value === undefined) {
            return;
        }

        setInternalValue(value);
    }, [value]);

    const resolvedValue = value ?? internalValue;

    return (
        <div className="space-y-2">
            <label className="text-sm">
                {label}
                {required && <span className="text-red-500 ml-1">*</span>}
            </label>
            <div className="relative">
                <select
                    value={resolvedValue}
                    onChange={(e) => {
                        if (value === undefined) {
                            setInternalValue(e.target.value);
                        }
                        onChange?.(e.target.value);
                    }}
                    required={required}
                    disabled={disabled}
                    className={`w-full px-4 py-3 rounded-[6px] border ${
                        error ? "border-[#FF4D4F]" : "border-[#E6E6E6]"
                    } text-[14px] focus:border-[#52C41A] focus:ring-1 focus:ring-[#52C41A]/30
                     outline-none transition-all duration-150 ${resolvedValue === "" ? "text-[#999999]" : "text-dark"} ${disabled ? "bg-gray-100 cursor-not-allowed" : ""}`}
                >
                    <option value="" disabled hidden className="!text-[#CCCCCC]">
                        {placeholder}
                    </option>
                    {normalizedOptions.map((opt, index) => (
                        <option
                            key={`${opt.value}-${index}`}
                            value={opt.value}
                            className="!text-dark"
                        >
                            {opt.label}
                        </option>
                    ))}
                </select>
            </div>
            {error && <p className="text-sm text-[#FF4D4F]">{error}</p>}
        </div>
    );
}
