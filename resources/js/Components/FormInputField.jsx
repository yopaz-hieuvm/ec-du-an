export default function FormInputField({
    type = "text",
    placeholder,
    className = "",
    autoComplete,
    required,
    name,
    label,
    value,
    onChange,
    error,
}) {
    return (
        <label className="block">
            <span className="mb-2 block text-[14px]">
                {label} {required && <span className="text-[#DB1A21]">*</span>}
            </span>
            <input
                type={type}
                placeholder={placeholder}
                className={`w-full rounded-[6px] border ${
                    error ? "border-[#FF4D4F]" : "border-[#E6E6E6]"
                } bg-white px-4 py-3 text-[14px] placeholder:text-[#CCCCCC] focus:border-[#52C41A] focus:ring-1 focus:ring-[#52C41A]/30 outline-none transition-all duration-150 ${className}`}
                autoComplete={autoComplete}
                required={required}
                name={name}
                value={value ?? ""}
                onChange={(event) => onChange?.(event.target.value)}
            />
            {error && <p className="mt-1 text-sm text-[#FF4D4F]">{error}</p>}
        </label>
    );
}
