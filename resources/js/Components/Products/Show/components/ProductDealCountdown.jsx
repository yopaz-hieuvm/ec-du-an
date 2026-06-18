import { useEffect, useMemo, useState } from "react";

const pad = (value) => String(Math.max(0, Math.floor(value))).padStart(2, "0");
const DEFAULT_DURATION_SECONDS = 3 * 60 * 60;

const resolveTimestamp = (deadline, durationSeconds) => {
    if (deadline instanceof Date) {
        return deadline.getTime();
    }

    if (typeof deadline === "string") {
        const parsed = Date.parse(deadline);
        if (!Number.isNaN(parsed)) {
            return parsed;
        }
    }

    if (typeof deadline === "number" && Number.isFinite(deadline)) {
        if (deadline > 1_000_000_000_000) {
            // assume timestamp in ms
            return deadline;
        }

        if (deadline > 0) {
            // assume seconds offset
            return Date.now() + deadline * 1000;
        }
    }

    if (
        typeof durationSeconds === "number" &&
        Number.isFinite(durationSeconds) &&
        durationSeconds > 0
    ) {
        return Date.now() + durationSeconds * 1000;
    }

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);

    if (endOfDay.getTime() <= Date.now()) {
        endOfDay.setDate(endOfDay.getDate() + 1);
        endOfDay.setHours(23, 59, 59, 999);
    }

    return endOfDay.getTime();
};

const calculateSegments = (targetTimestamp) => {
    const delta = Math.max(0, Math.floor((targetTimestamp - Date.now()) / 1000));
    const hours = Math.floor(delta / 3600);
    const minutes = Math.floor((delta % 3600) / 60);
    const seconds = delta % 60;

    return [pad(hours), pad(minutes), pad(seconds)];
};

export default function ProductDealCountdown({
    deadline,
    durationSeconds,
    className = "",
    iconClassName = "",
}) {
    const targetTimestamp = useMemo(
        () => resolveTimestamp(deadline, durationSeconds ?? DEFAULT_DURATION_SECONDS),
        [deadline, durationSeconds]
    );

    const [segments, setSegments] = useState(() => calculateSegments(targetTimestamp));

    useEffect(() => {
        setSegments(calculateSegments(targetTimestamp));
        const interval = setInterval(() => {
            setSegments(calculateSegments(targetTimestamp));
        }, 1000);

        return () => clearInterval(interval);
    }, [targetTimestamp]);

    return (
        <div className={`flex items-center gap-2 text-primary ${className}`}>
            <span className={`inline-flex h-7 w-7 items-center justify-center ${iconClassName}`}>
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    className="h-4 w-4 text-[#DB1A21]"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="8" />
                    <path d="M12 8v4l2.5 1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            </span>
            <div className="flex items-center gap-1">
                {segments.map((value, index) => (
                    <div key={`countdown-${value}-${index}`} className="flex items-center">
                        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#FFFFFF] text-[12px] leading-none text-[#820014] shadow-[0_0_12px_rgba(0,0,0,0.1)]">
                            {value}
                        </div>
                        {index < segments.length - 1 && (
                            <span className="px-1 text-base font-semibold text-[#DB1A21]">:</span>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
