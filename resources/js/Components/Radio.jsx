import { useId } from "react";

export function Radio({ label, name, value, checked, defaultChecked, onChange }) {
    const id = useId();

    return (
        <label htmlFor={id} className="flex items-center gap-2 cursor-pointer select-none">
            <input
                id={id}
                type="radio"
                name={name}
                value={value}
                checked={checked}
                defaultChecked={defaultChecked}
                onChange={() => onChange?.(value)}
                className="peer hidden"
            />

            <span
                className="
                    relative h-6 w-6 rounded-full border border-gray-400
                    transition-colors
                    peer-checked:border-[#DB1A21]

                    after:content-['']
                    after:absolute after:inset-1
                    after:rounded-full after:bg-[#DB1A21]
                    after:scale-0 after:opacity-0
                    after:transition-all
                    peer-checked:after:scale-100
                    peer-checked:after:opacity-100
                "
            />

            <span className="text-sm text-gray-700">{label}</span>
        </label>
    );
}
