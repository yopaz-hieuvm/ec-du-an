import { useMemo, useState } from "react";
import ViewPasswordSVG from "@/assets/icons/view-password.svg";
import HidePasswordSVG from "@/assets/icons/hide-password.svg";
import IconMail from "@/assets/icons/icon-mail.svg";
import IconPassword from "@/assets/icons/icon-password.svg";
import IconUser from "@/assets/icons/icon-user.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function AuthInputField(props) {
    const {
        id,
        label,
        type = "text",
        value,
        onChange,
        placeholder,
        autoComplete,
        inputMode,
        error,
        icon = "mail",
        required = false,
        helperText,
        prefix,
        className = "",
        labelClassName = "",
        inputWrapperClassName = "",
        inputClassName = "",
        errorClassName = "",
    } = props;
    const { t } = useI18n();
    const isPasswordField = type === "password";
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const iconSrc = useMemo(() => {
        if (!icon) return null;
        if (icon === "mail") return IconMail;
        if (icon === "lock") return IconPassword;
        if (icon === "user") return IconUser;
        return null;
    }, [icon]);

    const inputType = isPasswordField && isPasswordVisible ? "text" : (type ?? "text");
    const labelClasses = useMemo(
        () =>
            [
                "text-sm font-normal lg:text-base",
                labelClassName || "text-[#999999] text-sm lg:text-base",
            ]
                .filter(Boolean)
                .join(" "),
        [labelClassName]
    );
    const inputClasses = useMemo(
        () =>
            [
                "min-w-0 flex-1 border-0 bg-transparent focus:ring-0",
                inputClassName || "text-sm text-[#1A1A1A] placeholder:text-[#B3B3B3] lg:text-base",
            ]
                .filter(Boolean)
                .join(" "),
        [inputClassName]
    );

    return (
        <div className={["space-y-2", className].filter(Boolean).join(" ")}>
            <label htmlFor={id} className={labelClasses}>
                {label}
                {required && (
                    <span className="ms-1 text-primary" aria-hidden="true">
                        *
                    </span>
                )}
            </label>
            <div
                className={[
                    "relative flex items-center rounded-[6px] border",
                    error
                        ? "border-[#F87171] focus-within:ring-red-100"
                        : "border-[#E6E6E6] focus-within:ring-[#FDEDED]",
                    "bg-white px-3 py-2 shadow-sm focus-within:ring-4 sm:px-4 sm:py-3 lg:px-5 lg:py-[5px]",
                    inputWrapperClassName,
                ]
                    .filter(Boolean)
                    .join(" ")}
            >
                {iconSrc && (
                    <img
                        src={iconSrc}
                        alt=""
                        className="text-[#B3B3B3] w-4 h-4 lg:w-5 lg:h-5"
                        aria-hidden="true"
                    />
                )}
                {prefix && (
                    <span className="flex items-center whitespace-nowrap rounded-[4px] bg-[#F5F5F5] px-3 py-2 text-xs font-medium text-[#666666] lg:px-4 lg:text-sm">
                        {prefix}
                    </span>
                )}
                <input
                    id={id}
                    type={inputType}
                    value={value}
                    onChange={onChange}
                    placeholder={placeholder}
                    autoComplete={autoComplete}
                    inputMode={inputMode}
                    className={inputClasses}
                />
                {isPasswordField && (
                    <button
                        type="button"
                        onClick={() => setIsPasswordVisible((previous) => !previous)}
                        className="ms-3 flex items-center justify-center text-[#B3B3B3] transition hover:text-[#666666]"
                        aria-label={
                            isPasswordVisible
                                ? t("auth.accessibility.hidePassword", "Hide password")
                                : t("auth.accessibility.showPassword", "Show password")
                        }
                    >
                        <img
                            src={isPasswordVisible ? HidePasswordSVG : ViewPasswordSVG}
                            alt=""
                            className={`text-gray-500 w-5 h-5 lg:w-6 lg:h-6 ${isPasswordVisible ? "opacity-100" : "opacity-70"}`}
                            aria-hidden="true"
                        />
                    </button>
                )}
            </div>
            {error && (
                <p className={["text-sm text-[#DC2626]", errorClassName].filter(Boolean).join(" ")}>
                    {error}
                </p>
            )}
            {helperText && <p className="text-sm text-[#808080]">{helperText}</p>}
        </div>
    );
}
