import { useState } from "react";
import eyeIcon from "@/assets/icons/eye-gray.svg";
import eyeOffIcon from "@/assets/icons/hide-password.svg";
import lockIcon from "@/assets/icons/lock.svg";

export default function PasswordInputField({
    label,
    required = false,
    value,
    defaultValue,
    onChange,
    placeholder,
    disabled = false,
    error,
    inputRef,
    name,
    autoComplete,
}) {
    const [show, setShow] = useState(false);
    const hasError = Boolean(error);

    return (
        <>
            <span className="flex items-center gap-2 text-sm sm:text-base text-[#999999]">
                <img src={lockIcon} alt="Lock" className="h-6 w-6" />
                {label}
                {required && <span className="text-red-500">*</span>}
            </span>

            <div className="space-y-1">
                <div
                    className={`
                        relative flex items-center
                        rounded-[6px] border
                        transition-colors
                        ${
                            hasError
                                ? "border-red-500 focus-within:border-red-500 focus-within:ring-1 focus-within:ring-red-500/60"
                                : "border-gray-200 focus-within:border-gray-300"
                        }
                        ${disabled ? "bg-gray-100" : "bg-white"}
                    `}
                >
                    <input
                        ref={inputRef}
                        name={name}
                        autoComplete={autoComplete}
                        type={show ? "text" : "password"}
                        value={value}
                        defaultValue={defaultValue}
                        onChange={(e) => onChange?.(e.target.value)}
                        disabled={disabled}
                        placeholder={placeholder}
                        className={`
                            w-full
                            rounded-[6px]
                            px-4
                            py-3
                            text-sm
                            outline-none
                            transition
                            border
                            placeholder:text-[#999999]
                            ${hasError ? "border-red-500 focus:border-red-500 focus:ring-red-500" : "border-gray-200 focus:border-[#52C41A] focus:ring-1 focus:ring-[#52C41A]"}
                            ${disabled ? "bg-gray-100 text-gray-500" : "bg-white text-gray-900"}
                        `}
                    />

                    <button
                        type="button"
                        onClick={() => setShow((v) => !v)}
                        disabled={disabled}
                        className="
                            absolute right-3 top-1/2 -translate-y-1/2
                            text-gray-400 hover:text-gray-600 disabled:opacity-60
                        "
                    >
                        <img
                            src={show ? eyeOffIcon : eyeIcon}
                            alt="Toggle password"
                            className="h-5 w-5"
                        />
                    </button>
                </div>

                {error && <p className="text-xs text-red-600">{error}</p>}
            </div>
        </>
    );
}
