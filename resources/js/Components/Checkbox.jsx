import { useId } from "react";

export default function Checkbox({
    label,
    checked,
    defaultChecked,
    disabled = false,
    onChange,
    name,
    className = "",
    checkboxClassName = "",
}) {
    const id = useId();

    return (
        <label
            htmlFor={id}
            className={`flex items-center gap-2 text-sm select-none
                ${disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
                ${className}
            `}
        >
            <input
                id={id}
                type="checkbox"
                name={name}
                disabled={disabled}
                checked={checked}
                defaultChecked={defaultChecked}
                onChange={(e) => onChange?.(e.target.checked)}
                className="peer hidden"
            />

            <span
                className={`
                    ${checkboxClassName ? checkboxClassName : "h-6 w-6"}
                    relative rounded border
                    transition-colors
                    peer-checked:bg-[#DB1A21] peer-checked:border-[#DB1A21]
                    ${disabled ? "bg-[#FAD1D3] border-[#FAD1D3]" : "border-gray-300"}
                    after:content-['']
                    after:absolute after:left-1/2 after:top-[40%]
                    after:h-[12px] after:w-[8px]
                    after:-translate-x-1/2 after:-translate-y-1/2
                    after:rotate-45
                    after:border-b-2 after:border-r-2 after:border-white
                    after:opacity-0 after:scale-0
                    after:transition-all
                    peer-checked:after:opacity-100
                    peer-checked:after:scale-100
                `}
            />

            <span className={disabled ? "text-gray-400" : "text-[#1A1A1A]"}>{label}</span>
        </label>
    );
}
