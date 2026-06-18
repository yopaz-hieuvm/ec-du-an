import { useSyncExternalStore } from "react";
import { compareService } from "@/services/compareService";
import { showErrorToast } from "@/utils/toast";
import i18n from "@/i18n";

const PLACEHOLDER_IMAGE = "https://placehold.co/200x200/EEE/31343C?text=Compare";
const ERROR_MESSAGE_KEY_MAP = {
    "compare.limit_reached": "compare.limitReached",
};

const initialState = {
    items: [],
    initialized: false,
    loading: false,
    error: null,
};

let state = initialState;
const listeners = new Set();

function subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function notify() {
    listeners.forEach((listener) => listener(state));
}

function setState(updater) {
    const nextState = typeof updater === "function" ? updater(state) : { ...state, ...updater };

    if (!nextState || nextState === state) {
        return;
    }

    state = nextState;
    notify();
}

function setLoading(loading) {
    setState((previous) => (previous.loading === loading ? previous : { ...previous, loading }));
}

function setError(error) {
    setState((previous) => ({ ...previous, error }));
}

function extractErrorMessage(error) {
    const responseData = error?.response?.data ?? {};

    return responseData?.errors?.compare?.[0] ?? responseData?.message ?? error?.message ?? null;
}

function resolveErrorMessage(message) {
    if (!message) {
        return message;
    }

    const mappedKey = ERROR_MESSAGE_KEY_MAP[message];
    if (mappedKey) {
        return i18n.t(
            mappedKey,
            "You can compare a maximum of 3 products. Remove an item to continue."
        );
    }

    if (typeof i18n?.exists === "function" && i18n.exists(message)) {
        return i18n.t(message);
    }

    return message;
}

function handleCompareError(error) {
    const message = resolveErrorMessage(extractErrorMessage(error));

    if (message) {
        showErrorToast(message);
    }
}

function mapItems(payloadItems = []) {
    return (payloadItems ?? []).map((item) => ({
        key: `compare:${item.id}`,
        serverId: item.id,
        productId: item.productId,
        variantId: item.variantId,
        name: item.name ?? "Product",
        url: item.url ?? null,
        image: item.image ?? PLACEHOLDER_IMAGE,
        price_display: item.price_display,
        priceValue: item.priceValue,
        old_price_display: item.old_price_display,
        rating: item.rating,
        sold: item.sold,
        stock: item.stock,
        seller: item.seller,
        brand: item.brand,
        description: item.description,
    }));
}

function setFromResponse(payload) {
    if (!payload) {
        return;
    }

    const items = mapItems(payload.items);

    setState({
        items,
        initialized: true,
        loading: false,
        error: null,
    });
}

export const compareStore = {
    getState: () => state,
    subscribe,
    actions: {
        reset() {
            setState(initialState);
        },
        hydrate(initialData) {
            if (state.initialized && !initialData) {
                return Promise.resolve(state);
            }

            if (initialData) {
                setFromResponse(initialData);
                return Promise.resolve(initialData);
            }

            setLoading(true);

            return compareService
                .getList()
                .then((list) => {
                    setFromResponse(list);
                    return list;
                })
                .catch((error) => {
                    setError(error);
                    return null;
                })
                .finally(() => setLoading(false));
        },

        async addVariant(variantId) {
            if (!variantId) {
                return null;
            }

            setLoading(true);

            try {
                const list = await compareService.addVariant(variantId);
                setFromResponse(list);
                return list;
            } catch (error) {
                setError(error);
                handleCompareError(error);
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async addProduct(productId) {
            if (!productId) {
                return null;
            }

            setLoading(true);

            try {
                const list = await compareService.addProduct(productId);
                setFromResponse(list);
                return list;
            } catch (error) {
                setError(error);
                handleCompareError(error);
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async remove(target) {
            const key = typeof target === "string" ? target : target?.key;

            if (!key) {
                return null;
            }

            const item = state.items.find((entry) => entry.key === key);

            if (!item?.serverId) {
                return null;
            }

            setLoading(true);

            try {
                const list = await compareService.removeItem(item.serverId);
                setFromResponse(list);
                return list;
            } catch (error) {
                setError(error);
                throw error;
            } finally {
                setLoading(false);
            }
        },
    },
};

export function useCompareStore(selector = (value) => value) {
    const snapshot = useSyncExternalStore(
        compareStore.subscribe,
        compareStore.getState,
        () => initialState
    );

    return selector(snapshot);
}
