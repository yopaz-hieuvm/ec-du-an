import FormSelectField from "../FormSelectField";
import { useI18n } from "@/Contexts/I18nContext";

export default function ProvinceSelect({
    provinces = [],
    value,
    onChange,
    label,
    placeholder,
    required = false,
    error,
}) {
    const { language } = useI18n();
    const isKhmer = language === "km-KH";

    const options = provinces.map((province) => ({
        value: province.code,
        label: isKhmer ? province.name + " - " + province.code : province.name + " - " + province.code,
    }));

    return (
        <FormSelectField
            label={label}
            placeholder={placeholder}
            options={options}
            value={value}
            onChange={onChange}
            required={required}
            error={error}
        />
    );
}
