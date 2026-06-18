export default function VendorTextField({
    id,
    label,
    value,
    onChange,
    placeholder,
    required,
    error,
    type = "text",
}) {
    return (
        <div className="space-y-2">
            <label htmlFor={id} className="text-[16px] font-normal text-[#999999]">
                {label}
                {required && (
                    <span className="ms-1 text-primary" aria-hidden>
                        *
                    </span>
                )}
            </label>
            <input
                id={id}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                className={`w-full rounded-[6px] border ${
                    error ? "border-[#F87171]" : "border-[#E6E6E6]"
                } bg-white px-4 py-3 text-base text-dark placeholder:text-[#B3B3B3] focus:border-primary focus:outline-none focus:ring-4 focus:ring-[#FDEDED]`}
            />
            {error && <p className="text-sm text-[#DC2626]">{error}</p>}
        </div>
    );
}
