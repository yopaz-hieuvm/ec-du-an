export default function InputField({ hasError = false, disabled, className = "", ...props }) {
    return (
        <input
            disabled={disabled}
            className={`
                w-full
                rounded-[6px]
                px-4
                py-3
                text-sm
                outline-none
                transition
                border
                ${
                    disabled
                        ? "bg-[#F2F2F2] text-[#1A1A1A] border-none cursor-not-allowed"
                        : "bg-white text-gray-900 border-gray-200"
                }
                ${
                    hasError
                        ? "border-red-500 focus:ring-red-500"
                        : "focus:border-[#52C41A] focus:ring-1 focus:ring-[#52C41A]"
                }
                ${className}
            `}
            {...props}
        />
    );
}
