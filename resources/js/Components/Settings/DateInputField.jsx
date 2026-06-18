import { forwardRef, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import DatePicker from "react-datepicker";
import dayjs from "dayjs";
import datepickerIcon from "@/assets/icons/date-picker.svg";
import "react-datepicker/dist/react-datepicker.css";
import localeData from "dayjs/plugin/localeData";

dayjs.extend(localeData);

const parseIsoDate = (dateString) => {
    if (!dateString) {
        return null;
    }

    const parsed = dayjs(dateString, "YYYY-MM-DD", true);
    return parsed.isValid() ? parsed : null;
};

const DatePickerButton = forwardRef(({ value, onClick, disabled, className }, ref) => (
    <button
        type="button"
        ref={ref}
        disabled={disabled}
        onClick={onClick}
        className={`${className} flex items-center justify-between gap-2 text-left`}
    >
        <span>{value || "DD/MM/YYYY"}</span>
        <img src={datepickerIcon} alt="" className="h-4 w-4 shrink-0" />
    </button>
));

DatePickerButton.displayName = "DatePickerButton";

const PopperContainer = ({ children }) => {
    if (typeof document === "undefined") {
        return children;
    }

    return createPortal(children, document.body);
};

const CustomHeader = ({
    date,
    decreaseMonth,
    increaseMonth,
    changeYear,
    changeMonth,
    minDate,
    maxDate,
}) => {
    const minYear = dayjs(minDate ?? "1900-01-01").year();
    const maxYear = dayjs(maxDate ?? new Date()).year();
    const totalYears = Math.max(maxYear - minYear + 1, 1);

    return (
        <div className="flex items-center justify-between bg-[#f1f5f9] px-3 py-2 text-gray-900">
            <button type="button" onClick={decreaseMonth} className="px-2 text-lg hover:opacity-80">
                ‹
            </button>

            <div className="flex items-center gap-2">
                <select
                    className="bg-transparent text-sm font-medium outline-none border-none appearance-none focus:outline-none focus:ring-0"
                    value={dayjs(date).month()}
                    onChange={(e) => changeMonth(Number(e.target.value))}
                >
                    {dayjs.months().map((m, i) => (
                        <option key={m} value={i} className="text-black">
                            {m}
                        </option>
                    ))}
                </select>

                <select
                    className="bg-transparent text-sm font-medium outline-none border-none appearance-none focus:outline-none focus:ring-0"
                    value={dayjs(date).year()}
                    onChange={(e) => changeYear(Number(e.target.value))}
                >
                    {Array.from({ length: totalYears }).map((_, i) => {
                        const year = minYear + i;
                        return (
                            <option key={year} value={year} className="text-black">
                                {year}
                            </option>
                        );
                    })}
                </select>
            </div>

            <button type="button" onClick={increaseMonth} className="px-2 text-lg hover:opacity-80">
                ›
            </button>
        </div>
    );
};

const CalendarContainer = ({ children, onToday }) => (
    <div className="flex flex-col rounded-md border border-gray-200 bg-white shadow-md">
        {children}
        <button
            type="button"
            onClick={onToday}
            className="w-full border-t border-gray-200 py-2 text-sm text-red-600 hover:bg-red-50"
        >
            Today {dayjs().format("DD/MM/YYYY")}
        </button>
    </div>
);

export default function DateInputField({
    value,
    defaultValue,
    onChange,
    disabled = false,
    className = "",
    ...rest
}) {
    const toDateValue = (dateString) => {
        const parsed = parseIsoDate(dateString);
        return parsed ? parsed.toDate() : null;
    };

    const [internalDate, setInternalDate] = useState(() => toDateValue(defaultValue));

    useEffect(() => {
        if (value !== undefined) {
            setInternalDate(toDateValue(value));
        }
    }, [value]);

    const selectedDate = useMemo(
        () => (value !== undefined ? toDateValue(value) : internalDate),
        [value, internalDate]
    );

    const handleDateChange = (nextDate) => {
        if (value === undefined) {
            setInternalDate(nextDate);
        }

        if (!nextDate) {
            onChange?.("");
            return;
        }

        onChange?.(dayjs(nextDate).format("YYYY-MM-DD"));
    };

    const inputClassName = `
        w-full rounded-[6px] border border-gray-200
        px-4 py-3 text-sm
        outline-none
        transition-colors
        focus:border-[#52C41A]
        focus:ring-1
        focus:ring-[#52C41A]
        ${disabled ? "bg-gray-100 text-gray-500 cursor-not-allowed" : "bg-white text-gray-900"}
        ${className}
    `;

    const minSelectableDate = useMemo(() => dayjs("1900-01-01").toDate(), []);
    const maxSelectableDate = useMemo(() => new Date(), []);

    return (
        <DatePicker
            selected={selectedDate}
            onChange={handleDateChange}
            dateFormat="dd/MM/yyyy"
            minDate={minSelectableDate}
            maxDate={maxSelectableDate}
            popperPlacement="bottom-start"
            popperClassName="z-50"
            popperContainer={PopperContainer}
            wrapperClassName="w-full"
            customInput={<DatePickerButton className={inputClassName} disabled={disabled} />}
            renderCustomHeader={(props) => <CustomHeader {...props} />}
            calendarContainer={({ children }) => (
                <CalendarContainer onToday={() => handleDateChange(new Date())}>
                    {children}
                </CalendarContainer>
            )}
            {...rest}
        />
    );
}
