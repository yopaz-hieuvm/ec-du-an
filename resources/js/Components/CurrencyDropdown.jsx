import chervonDown from "@/assets/icons/chevron-down.svg";

export default function CurrencyDropdown({
    value,
    options,
    onSelect,
    open,
    onToggle,
    onClose,
    currencyAria,
    disabled,
    isBusy,
}) {
    const selected = options.find((option) => option.value === value) ?? options[0];

    return (
        <div className="relative">
            <button
                className="relative flex items-center gap-2 px-6 py-1 text-xs sm:text-sm font-medium cursor-pointer"
                onClick={() => {
                    if (!disabled) {
                        onToggle();
                    }
                }}
                aria-label={currencyAria}
                disabled={disabled}
                aria-busy={isBusy}
            >
                <span className="text-sm leading-none">{selected?.label}</span>
                <img src={chervonDown} alt="Chervon Down" className="absolute right-1" />
            </button>

            {open && (
                <ul className="absolute right-0 mt-1 w-24 bg-white shadow-lg border rounded z-[9999]">
                    {options.map((opt) => (
                        <li
                            key={opt.value}
                            className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                onSelect(opt.value);
                                onClose();
                            }}
                        >
                            <span className="text-sm leading-none">{opt.label}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
