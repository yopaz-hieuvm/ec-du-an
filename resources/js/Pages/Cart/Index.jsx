import { Head, router, usePage } from "@inertiajs/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import CartSellerSection from "@/Components/ShoppingCart/CartSellerSection";
import { RemoveButton } from "@/Components/ShoppingCart/RemoveButton";
import { cartStore, useCartStore } from "@/stores/cartStore";
import draftCheckoutService from "@/services/draftCheckoutService";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";
import ConfirmationDialog from "@/Components/Modals/ConfirmationDialog";
import CartCheckoutActions from "@/Components/ShoppingCart/CartCheckoutActions";
import GuestCheckoutModal from "@/Components/ShoppingCart/GuestCheckoutModal";
import EmptyCartIllustration from "@/assets/icons/no-results-cart.svg";
import homeIcon from "@/assets/icons/home.svg";
import { isItemSelectable } from "@/utils/cartAvailability";

const maskStyles = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    maskSize: "contain",
    WebkitMaskSize: "contain",
};

export default function CartIndex() {
    const { props } = usePage();
    const { cart, loading, initialized } = useCartStore((state) => ({
        cart: state.cart,
        loading: state.loading,
        initialized: state.initialized,
    }));
    const { t } = useI18n();
    const isAuthenticated = Boolean(props?.auth?.user);
    const [selectedItems, setSelectedItems] = useState(() => new Set());
    const [confirmingRemoval, setConfirmingRemoval] = useState(false);
    const [pendingRemovalIds, setPendingRemovalIds] = useState([]);
    const [confirmRemovalMode, setConfirmRemovalMode] = useState("single");
    const [creatingDraft, setCreatingDraft] = useState(false);
    const [checkoutError, setCheckoutError] = useState(null);
    const [showGuestCheckoutModal, setShowGuestCheckoutModal] = useState(false);

    useEffect(() => {
        if (!initialized && !loading) {
            cartStore.actions.hydrate().catch(() => {
                // ignore hydration errors here; modal can retry later
            });
        }
    }, [initialized, loading]);

    const isReactNativeWebView = useMemo(
        () => typeof window !== "undefined" && !!window.ReactNativeWebView,
        []
    );
    const sellers = useMemo(() => cart?.sellers ?? [], [cart?.sellers]);
    const allItems = useMemo(() => sellers.flatMap((seller) => seller.items ?? []), [sellers]);
    const selectableItems = useMemo(() => allItems.filter(isItemSelectable), [allItems]);

    useEffect(() => {
        setSelectedItems(() => {
            const next = new Set();

            selectableItems.forEach((item) => {
                if (item.is_selected) {
                    next.add(item.id);
                }
            });

            return next;
        });
    }, [selectableItems]);

    useEffect(() => {
        if (confirmingRemoval) {
            return;
        }

        const timeout = window.setTimeout(() => {
            setPendingRemovalIds([]);
            setConfirmRemovalMode("single");
        }, 250);

        return () => window.clearTimeout(timeout);
    }, [confirmingRemoval]);

    const totalItems = useMemo(() => allItems.length, [allItems]);

    const selectedItemsList = useMemo(
        () => selectableItems.filter((item) => selectedItems.has(item.id)),
        [selectableItems, selectedItems]
    );

    const hasProducts = totalItems > 0;
    const hasSelectableProducts = selectableItems.length > 0;
    const hasSelection = selectedItemsList.length > 0;
    const isAllChecked =
        hasSelectableProducts &&
        sellers
            .map((seller) => (seller.items ?? []).filter(isItemSelectable))
            .filter((items) => items.length > 0)
            .every((items) => items.every((item) => selectedItems.has(item.id)));

    const { subtotalFormatted, totalFormatted } = useMemo(() => {
        const currencySymbol = "$";
        const selectedSubtotalValue = Number(
            cart?.totals?.selected_subtotal ??
                cart?.totals?.grand_total ??
                cart?.totals?.subtotal ??
                0
        );
        const formattedSelectedSubtotal =
            cart?.totals?.selected_subtotal_formatted ??
            cart?.totals?.grand_total_formatted ??
            cart?.totals?.subtotal_formatted ??
            `${currencySymbol}${selectedSubtotalValue.toFixed(2)}`;

        return {
            subtotalFormatted: formattedSelectedSubtotal,
            totalFormatted: formattedSelectedSubtotal,
        };
    }, [
        cart?.totals?.selected_subtotal,
        cart?.totals?.selected_subtotal_formatted,
        cart?.totals?.grand_total,
        cart?.totals?.grand_total_formatted,
        cart?.totals?.subtotal,
        cart?.totals?.subtotal_formatted,
    ]);

    const handleToggleAll = useCallback(
        (selected) => {
            const itemIds = selectableItems.map((item) => item.id);
            const previousSelection = new Set(selectedItems);

            setSelectedItems(() => (selected ? new Set(itemIds) : new Set()));

            cartStore.actions.setSelections(itemIds, selected).catch(() => {
                setSelectedItems(previousSelection);
            });
        },
        [selectableItems, selectedItems]
    );

    const handleToggleSeller = useCallback(
        (sellerId, selected) => {
            const previousSelection = new Set(selectedItems);

            setSelectedItems((previous) => {
                const next = new Set(previous);
                const seller = sellers.find((entry) => entry.id === sellerId);

                if (!seller) {
                    return previous;
                }

                const selectableSellerItems = (seller.items ?? []).filter(isItemSelectable);

                if (selectableSellerItems.length === 0) {
                    return previous;
                }

                selectableSellerItems.forEach((item) => {
                    if (selected) {
                        next.add(item.id);
                    } else {
                        next.delete(item.id);
                    }
                });

                return next;
            });

            const seller = sellers.find((entry) => entry.id === sellerId);
            const sellerSelectableIds = (seller?.items ?? [])
                .filter(isItemSelectable)
                .map((item) => item.id);

            cartStore.actions.setSelections(sellerSelectableIds, selected).catch(() => {
                setSelectedItems(previousSelection);
            });
        },
        [selectedItems, sellers]
    );

    const handleToggleItem = useCallback(
        (itemId, selected) => {
            const item = allItems.find((entry) => entry.id === itemId);

            if (!item || !isItemSelectable(item)) {
                return;
            }

            const previousSelection = new Set(selectedItems);

            setSelectedItems((previous) => {
                const next = new Set(previous);

                if (selected) {
                    next.add(itemId);
                } else {
                    next.delete(itemId);
                }

                return next;
            });

            cartStore.actions.setSelection(itemId, selected).catch(() => {
                setSelectedItems(previousSelection);
            });
        },
        [allItems, selectedItems]
    );

    const handleIncreaseQuantity = useCallback((itemId) => {
        cartStore.actions.increment(itemId);
    }, []);

    const handleDecreaseQuantity = useCallback((itemId) => {
        cartStore.actions.decrement(itemId);
    }, []);

    const requestRemoveItems = useCallback(
        (itemIds) => {
            if (!Array.isArray(itemIds) || itemIds.length === 0 || confirmingRemoval) {
                return;
            }

            const uniqueItemIds = Array.from(new Set(itemIds));
            const nextMode = uniqueItemIds.length === 1 ? "single" : "multiple";

            setPendingRemovalIds(uniqueItemIds);
            setConfirmRemovalMode(nextMode);
            setConfirmingRemoval(true);
        },
        [confirmingRemoval]
    );

    const handleRemoveItem = useCallback(
        (itemId) => {
            requestRemoveItems([itemId]);
        },
        [requestRemoveItems]
    );

    const handleRemoveSelected = useCallback(() => {
        if (selectedItems.size === 0) {
            return;
        }

        requestRemoveItems(Array.from(selectedItems));
    }, [requestRemoveItems, selectedItems]);

    const handleCancelRemove = useCallback(() => {
        setConfirmingRemoval(false);
    }, []);

    const handleConfirmRemove = useCallback(() => {
        if (pendingRemovalIds.length === 0) {
            setConfirmingRemoval(false);
            return;
        }

        cartStore.actions.removeMany(pendingRemovalIds);

        setSelectedItems((previous) => {
            if (previous.size === 0) {
                return previous;
            }

            const next = new Set(previous);
            pendingRemovalIds.forEach((id) => next.delete(id));
            return next;
        });

        setConfirmingRemoval(false);
    }, [pendingRemovalIds]);

    const checkoutDisabled = !hasSelection;

    const startCheckout = useCallback(async () => {
        if (checkoutDisabled || creatingDraft) {
            return;
        }

        setCheckoutError(null);
        setCreatingDraft(true);

        try {
            const draft = await draftCheckoutService.createFromCart();
            const token = draft?.token;

            if (!token) {
                throw new Error("draft_checkout_token_unavailable");
            }

            router.visit(route("checkout.index"), {
                data: { draft_token: token },
            });
        } catch (error) {
            const rawMessage = error?.response?.data?.message ?? error?.message ?? null;
            setCheckoutError(rawMessage);
        } finally {
            setCreatingDraft(false);
        }
    }, [checkoutDisabled, creatingDraft]);

    const handleCheckoutClick = useCallback(() => {
        if (checkoutDisabled || creatingDraft) {
            return;
        }

        if (!isAuthenticated) {
            setShowGuestCheckoutModal(true);
            return;
        }

        startCheckout();
    }, [checkoutDisabled, creatingDraft, isAuthenticated, startCheckout]);

    const handleGuestCheckout = useCallback(() => {
        startCheckout();
    }, [startCheckout]);

    const handleOpenLogin = useCallback(() => {
        const loginUrl = typeof route === "function" ? route("login") : "/login";
        setShowGuestCheckoutModal(false);
        router.visit(loginUrl);
    }, []);

    const handleCloseGuestModal = useCallback(() => {
        if (creatingDraft) {
            return;
        }
        setShowGuestCheckoutModal(false);
    }, [creatingDraft]);

    return (
        <>
            <Head title={t("cart.pageTitle", "Shopping Cart")} />
            <StorefrontLayout
                title={t("cart.pageHeader", "Shopping cart")}
                breadcrumbs={[
                    { label: t("navigation.home", "Home"), href: "/" },
                    { label: t("cart.pageHeader", "Shopping cart") },
                ]}
                wrapperClassName="text-[#1A1A1A]"
                footerClassName={`pb-[170px] lg:pb-0 ${totalItems === 0 ? "!pb-0" : ""}`}
                footerNewsletterClassName={`${isReactNativeWebView && hasProducts ? "pb-[200px]" : ""}`}
            >
                {hasProducts ? (
                    <>
                        <main className="mx-auto flex w-full max-w-[1320px] flex-col gap-8 px-4 pb-[220px] pt-7 lg:flex-row lg:items-start lg:gap-10 lg:px-6 lg:pb-20">
                            <section className="flex-1 space-y-4 lg:space-y-6 w-full">
                                <div className="rounded-[5px] bg-[#F2F2F2] px-3 py-[10px] lg:px-6 lg:py-5 mb-5">
                                    <div className="flex items-center gap-3 text-[14px] font-[500] uppercase text-[#4D4D4D]">
                                        <input
                                            type="checkbox"
                                            checked={isAllChecked}
                                            onChange={(event) =>
                                                handleToggleAll(event.target.checked)
                                            }
                                            className="h-5 w-5 rounded-[3px] border-[#CCCCCC] text-[#D71E28] focus:ring-[#D71E28] hover:cursor-pointer focus:outline-none focus:ring-0 focus:ring-offset-0
                                            focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0
                                            !outline-none !ring-0 !ring-offset-0"
                                        />
                                        <span className="xl:w-[350px] text-gray-700 text-xs font-medium uppercase lg:text-sm">
                                            {t("cart.productHeader", "Product")} ({totalItems})
                                        </span>
                                        <span className="hidden xl:block xl:w-[140px]">
                                            {t("cart.priceColumn", "Price")}
                                        </span>
                                        <span className="hidden xl:block xl:w-[136px]">
                                            {t("cart.quantityColumn", "Quantity")}
                                        </span>
                                        <span className="hidden xl:block xl:w-[92px]">
                                            {t("cart.totalColumn", "Total")}
                                        </span>
                                        <RemoveButton onRemove={handleRemoveSelected} />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    {sellers.map((seller) => (
                                        <CartSellerSection
                                            key={seller.id}
                                            seller={seller}
                                            selectedItems={selectedItems}
                                            onToggleSeller={handleToggleSeller}
                                            onToggleItem={handleToggleItem}
                                            onIncrease={handleIncreaseQuantity}
                                            onDecrease={handleDecreaseQuantity}
                                            onRemoveItem={handleRemoveItem}
                                        />
                                    ))}
                                </div>
                            </section>
                            <CartCheckoutActions
                                subtotalFormatted={subtotalFormatted}
                                totalFormatted={totalFormatted}
                                selectedItemsCount={selectedItemsList.length}
                                onCheckout={handleCheckoutClick}
                                checkoutDisabled={checkoutDisabled}
                                creatingDraft={creatingDraft}
                                checkoutError={checkoutError}
                            />
                        </main>
                    </>
                ) : (
                    <div className="mx-auto flex h-[480px] w-full max-w-[600px] flex-col items-center justify-center gap-4 px-4 text-center">
                        <img
                            src={EmptyCartIllustration}
                            alt={t("cart.empty.title", "Your cart is empty.")}
                            className="h-[86px] lg:h-40 w-auto"
                        />
                        <p className="text-sm text-[#8C8C8C]">
                            {t("cart.empty.title", "Your cart is empty.")}
                        </p>
                        <button
                            type="button"
                            onClick={() => router.visit("/")}
                            className="mt-[20px] lg:mt-[44px] inline-flex items-center justify-center gap-2 rounded-full border border-primary px-6 py-3 text-sm font-semibold text-primary transition hover:bg-primary hover:text-white"
                        >
                            <span
                                className="inline-block h-5 w-5 bg-current"
                                style={{
                                    ...maskStyles,
                                    maskImage: `url(${homeIcon})`,
                                    WebkitMaskImage: `url(${homeIcon})`,
                                }}
                                aria-hidden="true"
                            />
                            {t("cart.backToHome", "Back to Home")}
                        </button>
                    </div>
                )}
            </StorefrontLayout>
            <ConfirmationDialog
                open={confirmingRemoval}
                onClose={handleCancelRemove}
                onCancel={handleCancelRemove}
                onConfirm={handleConfirmRemove}
                title={
                    confirmRemovalMode === "single"
                        ? t(
                              "cart.confirmRemove.itemTitle",
                              "Are you sure you want to delete this item from your cart?"
                          )
                        : t(
                              "cart.confirmRemove.itemsTitle",
                              "Are you sure you want to delete these items from your cart?"
                          )
                }
                description={
                    confirmRemovalMode === "single"
                        ? t(
                              "cart.confirmRemove.itemDescription",
                              "This item will be removed from your cart. Continue?"
                          )
                        : t(
                              "cart.confirmRemove.itemsDescription",
                              "These items will be removed from your cart. Continue?"
                          )
                }
                cancelLabel={t("cart.confirmRemove.cancel", "Cancel")}
                confirmLabel={t("cart.confirmRemove.delete", "Delete")}
            />
            <GuestCheckoutModal
                open={showGuestCheckoutModal}
                items={selectedItemsList}
                onClose={handleCloseGuestModal}
                onSignIn={handleOpenLogin}
                onGuestCheckout={handleGuestCheckout}
                processing={creatingDraft}
                errorMessage={checkoutError}
            />
        </>
    );
}
