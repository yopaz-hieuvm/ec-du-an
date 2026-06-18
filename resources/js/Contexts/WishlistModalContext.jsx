import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { router } from "@inertiajs/react";
import WishlistModal from "@/Components/WishlistModal";
import { wishlistStore, useWishlistStore } from "@/stores/wishlistStore";
import { useAuthStore } from "@/stores/authStore";

const WishlistModalContext = createContext(null);

const resolveWishlistUrl = () => {
    if (typeof route === "function") {
        return route("wishlist.index");
    }

    return "/wishlist";
};

export function WishlistModalProvider({ children, initialWishlist }) {
    const [isOpen, setIsOpen] = useState(false);
    const authUser = useAuthStore((store) => store.user);
    const isAuthenticated = Boolean(authUser);
    const { items, initialized } = useWishlistStore((store) => ({
        items: store.items,
        initialized: store.initialized,
    }));

    useEffect(() => {
        if (!isAuthenticated) {
            wishlistStore.actions.reset();
            return;
        }

        if (!initialized) {
            wishlistStore.actions.hydrate(initialWishlist);
        }
    }, [initialized, initialWishlist, isAuthenticated]);

    const requireAuth = useCallback(() => {
        if (isAuthenticated) {
            return true;
        }

        const loginUrl = typeof route === "function" ? route("login") : "/login";
        router.visit(loginUrl);
        return false;
    }, [isAuthenticated]);

    const openWishlist = useCallback(() => {
        if (!requireAuth()) {
            return;
        }
        setIsOpen(true);
    }, [requireAuth]);

    const toggleItem = useCallback(
        async (product, options = {}) => {
            const { openOnAdd = false } = options;

            if (!requireAuth()) {
                return { added: false, item: null };
            }

            const result = await wishlistStore.actions.toggleItem(product);

            if (result?.added && openOnAdd) {
                setIsOpen(true);
            }

            return result;
        },
        [requireAuth]
    );

    const addItem = useCallback(
        (product, options = {}) => toggleItem(product, options),
        [toggleItem]
    );

    const removeItem = useCallback(
        (target) => {
            if (!requireAuth()) {
                return;
            }
            wishlistStore.actions.remove(target);
        },
        [requireAuth]
    );

    const clear = useCallback(() => {
        wishlistStore.actions.clearLocal();
    }, []);

    const navigateToWishlist = useCallback(() => {
        if (!requireAuth()) {
            return;
        }

        const wishlistUrl = resolveWishlistUrl();
        setIsOpen(false);
        router.visit(wishlistUrl);
    }, [requireAuth]);

    const value = useMemo(
        () => ({
            open: isOpen,
            items,
            openWishlist,
            addItem,
            toggleItem,
            removeItem,
            clear,
            close: () => setIsOpen(false),
        }),
        [isOpen, items, openWishlist, addItem, toggleItem, removeItem, clear]
    );

    return (
        <WishlistModalContext.Provider value={value}>
            {children}
            <WishlistModal
                open={isOpen}
                items={items}
                onClose={() => setIsOpen(false)}
                onRemove={removeItem}
                onViewWishlist={navigateToWishlist}
            />
        </WishlistModalContext.Provider>
    );
}

export function useWishlistModal() {
    const context = useContext(WishlistModalContext);

    if (!context) {
        throw new Error("useWishlistModal must be used within a WishlistModalProvider.");
    }

    return context;
}
