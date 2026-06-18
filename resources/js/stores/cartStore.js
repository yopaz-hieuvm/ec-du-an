import { useSyncExternalStore } from "react";
import { cartService } from "@/services/cartService";
const initialState = {
    cart: null,
    items: [],
    summary: buildSummary(null),
    cartCount: 0,
    initialized: false,
    loading: false,
    error: null,
};

let state = initialState;
const listeners = new Set();

function notify() {
    for (const listener of listeners) {
        listener(state);
    }
}

function setState(updater) {
    const nextState = typeof updater === "function" ? updater(state) : { ...state, ...updater };

    if (nextState === state) {
        return;
    }

    state = nextState;
    notify();
}

function buildSummary(cart) {
    const subtotal = Number(cart?.totals?.subtotal ?? 0);
    const total = subtotal;

    return {
        subtotal,
        tax: 0,
        total,
        formatted: {
            subtotal: cart?.totals?.subtotal_formatted ?? "",
            tax: "",
            total: cart?.totals?.subtotal_formatted ?? "",
        },
    };
}

function recomputeDerived(cart, items) {
    const summary = buildSummary(cart);
    const cartCount = items.reduce((accumulator, item) => accumulator + item.quantity, 0);

    return { items, summary, cartCount };
}

function mapServerItems(cart) {
    if (!cart) {
        return [];
    }

    return (cart.items_flat ?? []).map((item) => {
        const quantity = Number(item.quantity ?? 0);
        const unitPrice = Number(item.unit_price ?? 0);
        const lineTotal = Number(item.line_total ?? 0);
        const stockCount =
            item.stock ?? item.only ?? item.quantity_available ?? item.available_quantity ?? null;
        const normalizedStock = stockCount === null ? null : Number(stockCount);
        const isOutOfStock = Number.isFinite(normalizedStock)
            ? normalizedStock <= 0
            : Boolean(item.is_out_of_stock ?? item.out_of_stock ?? item.out_of_stock_status);
        const key = `server:${item.id}`;
        const productName = item.product_name ?? item.name ?? "Product";

        return {
            key,
            source: "server",
            cartItemId: item.id,
            id: item.id,
            productId: item.product_id ?? null,
            variantId: item.variant_id ?? null,
            name: productName,
            productName,
            variantName: item.variant_name ?? null,
            color: item.color ?? null,
            storage: item.storage ?? null,
            image: item.image ?? "https://placehold.co/120x120",
            price_display: item.unit_price_formatted ?? "",
            priceValue: unitPrice,
            old_price_display: item.old_price_formatted ?? item.old_price_display ?? null,
            oldPriceValue: item.old_price ?? null,
            quantity,
            unit_price: unitPrice,
            unit_price_formatted: item.unit_price_formatted ?? "",
            old_price: item.old_price ?? null,
            old_price_formatted: item.old_price_formatted ?? null,
            line_total: lineTotal,
            line_total_formatted: item.line_total_formatted ?? "",
            seller_id: item.seller_id ?? null,
            seller_name: item.seller_name ?? null,
            only: Number.isFinite(normalizedStock) ? normalizedStock : null,
            is_out_of_stock: isOutOfStock,
            is_selected: Boolean(item.is_selected ?? true),
            raw: item,
        };
    });
}

function updateStateFromCart(cart) {
    setState((previous) => {
        const normalizedCart = cart ?? null;
        const serverItems = mapServerItems(normalizedCart);
        const derived = recomputeDerived(normalizedCart, serverItems);

        return {
            ...previous,
            cart: normalizedCart,
            items: derived.items,
            summary: derived.summary,
            cartCount: derived.cartCount,
            initialized: true,
            error: null,
        };
    });
}

function normalizeServerItemKey(identifier) {
    if (identifier === null || identifier === undefined) {
        return null;
    }

    const raw = String(identifier);

    if (raw.startsWith("server:")) {
        return raw;
    }

    return `server:${raw}`;
}

function getServerItemByKey(key) {
    const normalizedKey = normalizeServerItemKey(key);

    if (!normalizedKey) {
        return undefined;
    }

    return state.items.find((item) => item.key === normalizedKey);
}

function setLoading(loading) {
    setState((previous) => ({
        ...previous,
        loading,
    }));
}

export const cartStore = {
    getState: () => state,
    subscribe: (listener) => {
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    },
    actions: {
        async hydrate(options = {}) {
            const force = Boolean(options.force);

            if (state.loading) {
                return;
            }

            if (state.initialized && !force) {
                return;
            }

            setLoading(true);

            try {
                const cart = await cartService.getCart();
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async addVariant({ variantId, quantity = 1 }) {
            if (!variantId) {
                throw new Error("Variant ID is required to add to cart.");
            }

            setLoading(true);

            try {
                const cart = await cartService.addToCart(variantId, {
                    quantity,
                });
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async addProduct(productId, quantity = 1) {
            if (!productId) {
                throw new Error("Product ID is required to add to cart.");
            }

            setLoading(true);

            try {
                const cart = await cartService.addProduct(productId, {
                    quantity,
                });
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async increment(key) {
            const serverItem = getServerItemByKey(key);

            if (serverItem) {
                return this.updateServerQuantity(serverItem, serverItem.quantity + 1);
            }

            return undefined;
        },

        async decrement(key) {
            const serverItem = getServerItemByKey(key);

            if (serverItem) {
                const nextQuantity = serverItem.quantity - 1;

                if (nextQuantity <= 0) {
                    return this.remove(key);
                }

                return this.updateServerQuantity(serverItem, nextQuantity);
            }

            return undefined;
        },

        async updateServerQuantity(item, quantity) {
            const limit = Number.isFinite(item.only) ? item.only : null;
            const clampedQuantity =
                limit !== null && quantity > limit ? Math.max(limit, item.quantity) : quantity;

            if (clampedQuantity === item.quantity) {
                return;
            }

            setLoading(true);

            try {
                const cart = await cartService.updateItem(item.cartItemId, {
                    quantity: clampedQuantity,
                });
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async setQuantity(key, quantity) {
            if (quantity <= 0) {
                return this.remove(key);
            }

            const serverItem = getServerItemByKey(key);

            if (serverItem) {
                return this.updateServerQuantity(serverItem, Math.trunc(quantity));
            }

            return undefined;
        },

        async remove(key) {
            const serverItem = getServerItemByKey(key);

            if (serverItem) {
                setLoading(true);

                try {
                    const cart = await cartService.removeItem(serverItem.cartItemId);
                    updateStateFromCart(cart);
                } catch (error) {
                    setState((previous) => ({
                        ...previous,
                        error,
                    }));
                    throw error;
                } finally {
                    setLoading(false);
                }

                return;
            }

            return undefined;
        },

        async removeMany(keys) {
            if (!Array.isArray(keys) || keys.length === 0) {
                return;
            }

            const ids = state.items.filter((item) => keys.includes(item.id)).map((item) => item.id);

            if (ids.length === 0) {
                return;
            }

            setLoading(true);

            try {
                const cart = await cartService.removeItems(ids);
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async clearAll() {
            const serverItems = [...state.items];

            if (serverItems.length === 0) {
                return;
            }

            setLoading(true);

            try {
                for (const item of serverItems) {
                    const cart = await cartService.removeItem(item.cartItemId);
                    updateStateFromCart(cart);
                }
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async setSelection(key, selected) {
            const serverItem = getServerItemByKey(key);

            if (!serverItem) {
                return;
            }

            setLoading(true);

            try {
                const cart = await cartService.updateItem(serverItem.cartItemId, {
                    quantity: serverItem.quantity,
                    is_selected: Boolean(selected),
                });
                updateStateFromCart(cart);
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },

        async setSelections(keys, selected) {
            if (!Array.isArray(keys) || keys.length === 0) {
                return;
            }

            const uniqueKeys = Array.from(new Set(keys));
            const serverItems = uniqueKeys.map((key) => getServerItemByKey(key)).filter(Boolean);

            if (serverItems.length === 0) {
                return;
            }

            setLoading(true);

            try {
                let latestCart = null;

                for (const item of serverItems) {
                    const cart = await cartService.updateItem(item.cartItemId, {
                        quantity: item.quantity,
                        is_selected: Boolean(selected),
                    });
                    latestCart = cart ?? latestCart;
                }

                if (latestCart) {
                    updateStateFromCart(latestCart);
                }
            } catch (error) {
                setState((previous) => ({
                    ...previous,
                    error,
                }));
                throw error;
            } finally {
                setLoading(false);
            }
        },
    },
};

export function useCartStore(selector = (value) => value) {
    const snapshot = useSyncExternalStore(
        cartStore.subscribe,
        cartStore.getState,
        () => initialState
    );

    return selector(snapshot);
}
