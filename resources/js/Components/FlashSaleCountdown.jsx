import { useEffect, useMemo, useRef, useState } from "react";

const FALLBACK_LABELS = ["HOURS", "MINS", "SECS"];

const defaultCountdown = [
    { label: "HOURS", value: "00" },
    { label: "MINS", value: "00" },
    { label: "SECS", value: "00" },
];

const pad = (value) => String(Math.max(0, value)).padStart(2, "0");

const collectLabels = (countdown) => {
    if (!Array.isArray(countdown) || countdown.length === 0) {
        return FALLBACK_LABELS;
    }

    return countdown.map((item, index) => {
        if (item?.label) return item.label;
        return FALLBACK_LABELS[index] ?? `PART_${index + 1}`;
    });
};

const parseCountDownSeconds = (countdown) => {
    if (!Array.isArray(countdown) || countdown.length === 0) return 0;

    let hours;
    let mins;
    let secs;

    countdown.forEach((item, index) => {
        const numericValue = Number(item?.value);
        if (!Number.isFinite(numericValue)) return;

        const label = (item?.label || "").toLowerCase();
        if (label.includes("hour") || label.includes("giờ")) {
            hours = hours ?? numericValue;
            return;
        }

        if (label.includes("min") || label.includes("phút")) {
            mins = mins ?? numericValue;
            return;
        }

        if (label.includes("sec") || label.includes("giây")) {
            secs = secs ?? numericValue;
            return;
        }

        if (index === 0 && hours === undefined) {
            hours = numericValue;
            return;
        }
        if (index === 1 && mins === undefined) {
            mins = numericValue;
            return;
        }
        if (index === 2 && secs === undefined) {
            secs = numericValue;
        }
    });

    return (hours ?? 0) * 3600 + (mins ?? 0) * 60 + (secs ?? 0);
};

const buildSegments = (msRemaining, labels) => {
    const safeLabels = labels.length ? labels : FALLBACK_LABELS;
    let delta = Math.max(0, Math.floor(msRemaining / 1000));
    const hours = Math.floor(delta / 3600);
    delta -= hours * 3600;
    const minutes = Math.floor(delta / 60);
    delta -= minutes * 60;
    const seconds = delta;

    return [
        { label: safeLabels[0] ?? FALLBACK_LABELS[0], value: pad(hours) },
        { label: safeLabels[1] ?? FALLBACK_LABELS[1], value: pad(minutes) },
        { label: safeLabels[2] ?? FALLBACK_LABELS[2], value: pad(seconds) },
    ];
};

const resolveDeadlineTimestamp = (deadline) => {
    if (!deadline) return null;

    if (deadline instanceof Date) {
        const value = deadline.getTime();
        return Number.isFinite(value) ? value : null;
    }

    if (typeof deadline === "number") {
        return Number.isFinite(deadline) ? deadline : null;
    }

    return null;
};

export default function FlashSaleCountdown({ countdown = defaultCountdown, deadline, onComplete }) {
    const labels = useMemo(() => collectLabels(countdown), [countdown]);

    const fallbackSegments = useMemo(() => {
        const source = Array.isArray(countdown) && countdown.length ? countdown : defaultCountdown;

        return labels.map((label, index) => ({
            label,
            value: source[index]?.value ?? defaultCountdown[index]?.value ?? "00",
        }));
    }, [countdown, labels]);

    const deadlineTimestamp = useMemo(() => resolveDeadlineTimestamp(deadline), [deadline]);

    const targetTimestamp = useMemo(() => {
        if (deadlineTimestamp) return deadlineTimestamp;
        const seconds = parseCountDownSeconds(countdown);
        if (!seconds) return null;
        return Date.now() + seconds * 1000;
    }, [countdown, deadlineTimestamp]);

    const [segments, setSegments] = useState(fallbackSegments);
    const hasCompletedRef = useRef(false);

    useEffect(() => {
        hasCompletedRef.current = false;
    }, [targetTimestamp]);

    useEffect(() => {
        if (targetTimestamp) return;
        setSegments(fallbackSegments);
    }, [fallbackSegments, targetTimestamp]);

    useEffect(() => {
        if (!targetTimestamp) return undefined;

        const tick = () => {
            const remaining = targetTimestamp - Date.now();

            if (remaining <= 0) {
                setSegments(buildSegments(0, labels));
                if (!hasCompletedRef.current) {
                    hasCompletedRef.current = true;
                    onComplete?.();
                }
                return true;
            }

            setSegments(buildSegments(remaining, labels));
            return false;
        };

        tick();

        const id = setInterval(() => {
            const ended = tick();
            if (ended) {
                clearInterval(id);
            }
        }, 1000);

        return () => clearInterval(id);
    }, [targetTimestamp, labels, onComplete]);

    return (
        <div className="flex items-center gap-1 text-gray-900">
            {segments.map((item, index) => (
                <div key={`${item.label}-${index}`} className="flex items-center">
                    <div className="flex w-[30px] h-[26px] lg:w-14 lg:h-14 flex-col items-center justify-center rounded-md bg-white px-3 py-2 lg:px-2 lg:py-1 shadow-[0_0_12px_rgba(0,0,0,0.10)]">
                        <span className="text-sm font-medium text-[#820014] sm:text-2xl">
                            {item.value}
                        </span>
                    </div>
                    {index !== segments.length - 1 && (
                        <span className="text-[10px] font-bold text-[#5C0011] sm:px-2 sm:text-lg">
                            :
                        </span>
                    )}
                </div>
            ))}
        </div>
    );
}
