import { useSyncExternalStore } from "react";

const initialState = {
    user: null,
};

let state = initialState;
const listeners = new Set();

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function setState(nextState) {
    state = nextState;
    listeners.forEach((listener) => listener(state));
}

export const authStore = {
    getState: () => state,
    subscribe,
    actions: {
        hydrate(user) {
            setState({ user: user ?? null });
        },
        setUser(user) {
            setState({ user: user ?? null });
        },
        clear() {
            setState(initialState);
        },
    },
};

export function useAuthStore(selector = (value) => value) {
    const snapshot = useSyncExternalStore(
        authStore.subscribe,
        authStore.getState,
        () => initialState
    );

    return selector(snapshot);
}
