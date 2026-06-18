const listeners = new Set();

const DEFAULT_TOAST = {
    type: "info",
    duration: 3500,
};

const createId = () => `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function subscribeToToasts(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function showToast(message, options = {}) {
    if (!message) {
        return null;
    }

    const toast = {
        ...DEFAULT_TOAST,
        ...options,
        id: createId(),
        message,
    };

    listeners.forEach((listener) => listener(toast));

    return toast.id;
}

export function showErrorToast(message, options = {}) {
    return showToast(message, { ...options, type: "error" });
}
