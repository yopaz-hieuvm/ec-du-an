import chervonDown from "@/assets/icons/chevron-down.svg";

export default function LanguageDropdown({
    language,
    availableLanguages,
    setLanguage,
    isPersisting,
    languageAria,
    open,
    onToggle,
    onClose,
}) {
    const selected = availableLanguages.find((l) => l.value === language);

    return (
        <div className="relative">
            <button
                className="relative flex items-center gap-2 px-6 py-1 text-xs sm:text-sm font-medium cursor-pointer"
                onClick={() => {
                    if (!isPersisting) {
                        onToggle();
                    }
                }}
                aria-label={languageAria}
                disabled={isPersisting}
                aria-busy={isPersisting}
            >
                <span className="w-4 h-4 flex items-center justify-center">
                    {typeof selected.symbol === "string" ? (
                        selected.symbol
                    ) : (
                        <img src={selected.symbol.props.src} />
                    )}
                </span>
                {selected.label}
                <img src={chervonDown} alt="Chervon Down" className="absolute right-1" />
            </button>

            {open && (
                <ul className="absolute right-0 mt-1 w-36 bg-white shadow-lg border rounded z-[9999]">
                    {availableLanguages.map((opt) => (
                        <li
                            key={opt.value}
                            className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 cursor-pointer"
                            onClick={() => {
                                setLanguage(opt.value);
                                onClose();
                            }}
                        >
                            <span className="w-4 h-4 flex items-center justify-center">
                                {typeof opt.symbol === "string" ? (
                                    opt.symbol
                                ) : (
                                    <img src={opt.symbol.props.src} alt={opt.label} />
                                )}
                            </span>
                            <span className="text-sm leading-none">{opt.label}</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
