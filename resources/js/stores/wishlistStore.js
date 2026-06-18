import { useSyncExternalStore } from "react";
import { wishlistService } from "@/services/wishlistService";

const PLACEHOLDER_IMAGE = "https://placehold.co/200x200/EEE/31343C?text=Wishlist";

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

function setLoading(isLoading) {
    setState((previous) =>
        previous.loading === isLoading ? previous : { ...previous, loading: isLoading }
    );
}

function setError(error) {
    setState((previous) => ({ ...previous, error }));
}

function resetState(overrides = {}) {
    state = {
        ...initialState,
        ...overrides,
    };
    notify();
}

function mapServerItems(items = []) {
    return (items ?? []).map((item) => ({
        key: `server:${item.id}`,
        source: "server",
        serverId: item.id,
        referenceKey: item.referenceKey,
        productId: item.productId,
        variantId: item.variantId,
        url: item.url ?? null,
        name: item.name ?? "Product",
        image: item.image ?? PLACEHOLDER_IMAGE,
        price_display: item.price_display ?? null,
        priceValue: item.priceValue ?? null,
        old_price_display: item.old_price_display ?? null,
        oldPriceValue: item.oldPriceValue ?? null,
        seller: item.seller ?? null,
        createdAt: item.created_at,
        stock: item.stock ?? null,
    }));
}

function setFromResponse(payload) {
    if (!payload) {
        return;
    }

    const serverItems = mapServerItems(payload.items);

    setState((previous) => ({
        ...previous,
        items: serverItems,
        initialized: true,
        loading: false,
        error: null,
    }));
}

function resolveVariantId(product, explicitVariantId) {
    if (explicitVariantId) {
        return explicitVariantId;
    }

    return (
        product?.variantId ??
        product?.defaultVariantId ??
        product?.defaultVariant?.id ??
        product?.variant?.id ??
        product?.variants?.[0]?.id ??
        null
    );
}

function getServerItemByKey(key) {
    return state.items.find((item) => item.key === key) ?? null;
}

function getServerItemByReference(referenceKey) {
    if (!referenceKey) {
        return null;
    }

    return state.items.find((item) => item.referenceKey === referenceKey) ?? null;
}

async function removeServerItem(item) {
    if (!item?.serverId) {
        return null;
    }

    setLoading(true);

    try {
        const wishlist = await wishlistService.removeItem(item.serverId);
        setFromResponse(wishlist);
        return wishlist;
    } catch (error) {
        setError(error);
        return null;
    } finally {
        setLoading(false);
    }
}

export const wishlistStore = {
    getState: () => state,
    subscribe,
    actions: {
        hydrate(initialData) {
            if (state.initialized && !initialData) {
                return Promise.resolve(state);
            }

            if (initialData) {
                setFromResponse(initialData);
                return Promise.resolve(initialData);
            }

            setLoading(true);

            return wishlistService
                .getWishlist()
                .then((wishlist) => {
                    setFromResponse(wishlist);
                    return wishlist;
                })
                .catch((error) => {
                    setError(error);
                    return null;
                })
                .finally(() => {
                    setLoading(false);
                });
        },

        async addVariant(variantId) {
            if (!variantId) {
                return null;
            }

            setLoading(true);

            try {
                const wishlist = await wishlistService.addVariant(variantId);
                setFromResponse(wishlist);
                return wishlist;
            } catch (error) {
                setError(error);
                return null;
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
                const wishlist = await wishlistService.addProduct(productId);
                setFromResponse(wishlist);
                return wishlist;
            } catch (error) {
                setError(error);
                return null;
            } finally {
                setLoading(false);
            }
        },

        async remove(target) {
            if (!target) {
                return null;
            }

            let key = target;

            if (typeof target === "object" && target.key) {
                key = target.key;
            }

            const serverItem = getServerItemByKey(key);

            if (serverItem) {
                return removeServerItem(serverItem);
            }

            return null;
        },

        async clear() {
            const serverItems = state.items.filter((item) => Boolean(item.serverId));

            if (serverItems.length === 0) {
                setState((previous) => ({
                    ...previous,
                    items: [],
                    initialized: true,
                    loading: false,
                }));
                return null;
            }

            setLoading(true);

            try {
                let latestWishlist = null;

                for (const item of serverItems) {
                    latestWishlist = await wishlistService.removeItem(item.serverId);
                }

                if (latestWishlist) {
                    setFromResponse(latestWishlist);
                }

                return latestWishlist;
            } catch (error) {
                setError(error);
                return null;
            } finally {
                setLoading(false);
            }
        },

        async toggleItem(product) {
            if (!product) {
                return { added: false, item: null };
            }

            const referenceKey = getWishlistItemKey(product);
            const variantId = resolveVariantId(product);
            const productId = product?.id ?? null;

            const serverMatch =
                getServerItemByReference(referenceKey) ??
                state.items.find((item) => {
                    if (variantId && item.variantId) {
                        return Number(item.variantId) === Number(variantId);
                    }

                    if (productId && item.productId) {
                        return Number(item.productId) === Number(productId);
                    }

                    return false;
                }) ??
                null;

            if (serverMatch) {
                await removeServerItem(serverMatch);
                return { added: false, item: serverMatch };
            }

            if (variantId) {
                await wishlistStore.actions.addVariant(variantId);
                const added =
                    getServerItemByReference(referenceKey) ??
                    state.items.find(
                        (item) => item.variantId && Number(item.variantId) === Number(variantId)
                    );
                return { added: Boolean(added), item: added ?? null };
            }

            if (productId) {
                await wishlistStore.actions.addProduct(productId);
                const added =
                    getServerItemByReference(referenceKey) ??
                    state.items.find(
                        (item) => item.productId && Number(item.productId) === Number(productId)
                    );
                return { added: Boolean(added), item: added ?? null };
            }

            return { added: false, item: null };
        },

        clearLocal() {
            return;
        },

        reset() {
            resetState();
        },
    },
};

export function getWishlistItemKey(product) {
    if (!product) {
        return null;
    }

    const variantId = resolveVariantId(product);
    if (variantId) {
        return `variant:${variantId}`;
    }

    if (product.id) {
        return `product:${product.id}`;
    }

    if (product.slug) {
        return `slug:${product.slug}`;
    }

    if (product.sku) {
        return `sku:${product.sku}`;
    }

    if (product.name) {
        return `name:${product.name}`.toLowerCase().replace(/\s+/g, "-");
    }

    return null;
}

export function useWishlistStore(selector = (value) => value) {
    const snapshot = useSyncExternalStore(
        wishlistStore.subscribe,
        wishlistStore.getState,
        () => initialState
    );

    return selector(snapshot);
}
