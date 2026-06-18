export default function ProductOptions({ attributes, selectedValues, onSelect, errorMessage }) {
    if (!attributes.length) {
        return null;
    }

    return (
        <div className="space-y-4">
            {attributes.map((attribute) => {
                const selectedValueId = selectedValues[attribute.code];
                const selectedValue = attribute.values.find(
                    (value) => value.id === selectedValueId
                );
                const selectedLabel = selectedValue?.label ?? selectedValue?.value ?? "";

                return (
                    <div key={attribute.id ?? attribute.code} className="flex flex-col gap-2">
                        <div className="flex gap-[10px]">
                            <span className="text-sm font-medium text-[#1A1A1A]">
                                {attribute.name}:
                            </span>
                            <span className="text-sm text-gray-700">{selectedLabel || ""}</span>
                        </div>

                        <div className="flex flex-wrap gap-4">
                            {attribute.values.map((value) => {
                                const label = value.label ?? value.value;
                                const isSelected = selectedValues[attribute.code] === value.id;

                                const handleSelect = () => onSelect(attribute.code, value.id);

                                if (attribute.is_visual) {
                                    return (
                                        <button
                                            key={`${attribute.code}-${value.id}`}
                                            type="button"
                                            title={label}
                                            aria-label={`Select ${
                                                attribute.name ?? "option"
                                            } ${label}`}
                                            onClick={handleSelect}
                                            className={`group relative flex h-[38px] w-[38px] items-center justify-center rounded-full border focus:outline-none ${
                                                isSelected
                                                    ? "border-primary"
                                                    : "border-[#CCCCCC] hover:border-gray-400"
                                            }`}
                                        >
                                            <span
                                                className="inline-block h-8 w-8 rounded-full shadow-[inset_0px_2px_6px_0px_#0000001F,inset_0px_-2px_6px_0px_#FFFFFF3D]"
                                                style={{
                                                    backgroundColor:
                                                        value.hex_code ?? value.value ?? "#D1D5DB",
                                                }}
                                            />
                                            <span
                                                role="tooltip"
                                                className="
                                            pointer-events-none
                                            absolute left-1/2 bottom-full mb-3
                                            hidden w-max -translate-x-1/2
                                            rounded-[4px] bg-[#191C1F] px-[8px] py-[6px]
                                            text-xs text-white
                                            group-hover:block
                                        "
                                            >
                                                {label}

                                                <span
                                                    aria-hidden="true"
                                                    className="
                                                absolute left-1/2 top-full
                                                -translate-x-1/2
                                                border-x-[6px] border-b-[6px] border-t-[6px]
                                                border-x-transparent border-t-[#191C1F] border-b-transparent
                                            "
                                                />
                                            </span>
                                        </button>
                                    );
                                }

                                return (
                                    <button
                                        key={`${attribute.code}-${value.id}`}
                                        type="button"
                                        onClick={handleSelect}
                                        className={`rounded-[5px] border px-4 py-2 text-sm transition ${
                                            isSelected
                                                ? "border-primary text-primary"
                                                : "border-[#D9D9D9] text-gray-700 hover:border-primary"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
            {errorMessage ? (
                <p className="text-sm text-[#DB1A21]" role="alert" aria-live="assertive">
                    {errorMessage}
                </p>
            ) : null}
        </div>
    );
}
