import { useEffect, useRef, useState } from "react";
import { subscribeToToasts } from "@/utils/toast";
import infoIcon from "@/assets/icons/ic-toast-info.svg";
import successIcon from "@/assets/icons/ic-toast-success.svg";
import warningIcon from "@/assets/icons/ic-toast-warning.svg";
import errorIcon from "@/assets/icons/ic-toast-error.svg";

const DEFAULT_DURATION = 3500;

const resolveDuration = (value) => {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? Math.max(1500, numeric) : DEFAULT_DURATION;
};

const typeStyles = {
    info: {
        background: "#EAF2FF",
        icon: infoIcon,
    },
    success: {
        background: "#E7F4E8",
        icon: successIcon,
    },
    warning: {
        background: "#FFF4E4",
        icon: warningIcon,
    },
    error: {
        background: "#FFE2E5",
        icon: errorIcon,
    },
};

export default function ToastContainer() {
    const [toasts, setToasts] = useState([]);
    const timeoutsRef = useRef(new Map());

    useEffect(() => {
        const unsubscribe = subscribeToToasts((toast) => {
            setToasts((previous) => [...previous, toast]);

            const timeout = setTimeout(() => {
                setToasts((previous) => previous.filter((item) => item.id !== toast.id));
                timeoutsRef.current.delete(toast.id);
            }, resolveDuration(toast.duration));

            timeoutsRef.current.set(toast.id, timeout);
        });

        const timeouts = timeoutsRef.current;
        return () => {
            unsubscribe();
            timeouts.forEach((timeoutId) => clearTimeout(timeoutId));
            timeouts.clear();
        };
    }, []);

    const removeToast = (id) => {
        setToasts((previous) => previous.filter((item) => item.id !== id));
        const timeoutId = timeoutsRef.current.get(id);
        if (timeoutId) {
            clearTimeout(timeoutId);
            timeoutsRef.current.delete(id);
        }
    };

    return (
        <div className="pointer-events-none fixed left-1/2 top-4 z-[2000] flex w-full max-w-[520px] -translate-x-1/2 flex-col items-center gap-2 px-4 sm:top-6">
            {toasts.map((toast) => {
                const { background, icon } = typeStyles[toast.type] ?? typeStyles.info;

                return (
                    <div
                        key={toast.id}
                        role="alert"
                        className="pointer-events-auto flex w-full items-start gap-3 rounded-[16px] px-4 py-3 shadow-md shadow-black/10 ring-1 ring-black/5"
                        style={{ backgroundColor: background }}
                    >
                        <span className="mt-[2px] inline-flex h-5 w-5 shrink-0 items-center justify-center">
                            <img src={icon} alt="" className="h-5 w-5" />
                        </span>
                        <div className="flex-1">
                            <p className={`text-xs leading-5 text-[#494A50]`}>
                                {toast.title ?? toast.message}
                            </p>
                            {toast.title && toast.message ? (
                                <p className="mt-[2px] text-sm text-gray-700">{toast.message}</p>
                            ) : null}
                        </div>
                        <button
                            type="button"
                            onClick={() => removeToast(toast.id)}
                            className="ml-auto h-[12px] w-[12px] text-gray-400 transition hover:text-gray-600"
                            aria-label="Close notification"
                        >
                            &times;
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
