import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import MiniCart from "@/Components/MiniCart";
import { cartStore, useCartStore } from "@/stores/cartStore";

const CartModalContext = createContext(null);

const resolveVariantId = (product, explicitVariantId) => {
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
};

export function CartModalProvider({ children }) {
    const [isOpen, setIsOpen] = useState(false);
    const { items, summary, cartCount, initialized, loading } = useCartStore((cartState) => ({
        items: cartState.items,
        summary: cartState.summary,
        cartCount: cartState.cartCount,
        initialized: cartState.initialized,
        loading: cartState.loading,
    }));

    useEffect(() => {
        if (!initialized && !loading) {
            cartStore.actions.hydrate().catch(() => {
                // Silently ignore hydrate failures; UI can retry on demand.
            });
        }
    }, [initialized, loading]);

    const openCart = useCallback(() => setIsOpen(true), []);

    const addItem = useCallback((product, options = {}) => {
        if (!product) {
            return;
        }

        const {
            quantity: requestedQuantity,
            openCartOnAdd = true,
            variantId: providedVariantId,
        } = options ?? {};

        const quantity = Math.max(1, Number(requestedQuantity ?? 1));
        const variantId = resolveVariantId(product, providedVariantId);
        let performAdd;

        if (variantId) {
            performAdd = cartStore.actions.addVariant({
                variantId,
                quantity,
            });
        } else if (product?.id) {
            performAdd = cartStore.actions.addProduct(product.id, quantity);
        } else {
            return;
        }

        performAdd
            .then(() => {
                if (openCartOnAdd) {
                    setIsOpen(true);
                }
            })
            .catch(() => {
                if (openCartOnAdd) {
                    setIsOpen(true);
                }
            });
    }, []);

    const updateQuantity = useCallback((key, quantity) => {
        cartStore.actions.setQuantity(key, quantity);
    }, []);

    const incrementQuantity = useCallback((key) => {
        cartStore.actions.increment(key);
    }, []);

    const decrementQuantity = useCallback((key) => {
        cartStore.actions.decrement(key);
    }, []);

    const removeItem = useCallback((key) => {
        cartStore.actions.remove(key);
    }, []);

    const clearCart = useCallback(() => {
        cartStore.actions.clearAll();
    }, []);

    const getItemCount = useMemo(() => items.length ?? 0, [items]);

    const value = useMemo(
        () => ({
            open: isOpen,
            loading,
            items,
            cartCount,
            getItemCount,
            summary,
            openCart,
            addItem,
            updateQuantity,
            incrementQuantity,
            decrementQuantity,
            removeItem,
            clearCart,
            close: () => setIsOpen(false),
        }),
        [
            isOpen,
            loading,
            items,
            cartCount,
            getItemCount,
            summary,
            openCart,
            addItem,
            updateQuantity,
            incrementQuantity,
            decrementQuantity,
            removeItem,
            clearCart,
        ]
    );

    return (
        <CartModalContext.Provider value={value}>
            {children}
            <MiniCart
                open={isOpen}
                items={items}
                cartCount={getItemCount}
                summary={summary}
                onClose={() => setIsOpen(false)}
                onIncrement={incrementQuantity}
                onDecrement={decrementQuantity}
                onRemove={removeItem}
                loading={loading}
            />
        </CartModalContext.Provider>
    );
}

export function useCartModal() {
    const context = useContext(CartModalContext);

    if (!context) {
        throw new Error("useCartModal must be used within a CartModalProvider component.");
    }

    return context;
}
