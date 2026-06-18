import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { Fragment, useState } from "react";
import CloseButton from "@/assets/icons/close-button.svg";
import { router } from "@inertiajs/react";
import { QuantityControlButton } from "./QuantityControlButton";
import { useI18n } from "@/Contexts/I18nContext";
import EmptyCartIllustration from "@/assets/icons/no-results-cart.svg";
import homeIcon from "@/assets/icons/home.svg";
import ConfirmationDialog from "@/Components/Modals/ConfirmationDialog";
import { draftCheckoutService } from "@/services/draftCheckoutService";
import { cartStore } from "@/stores/cartStore";

const maskStyles = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    maskSize: "contain",
    WebkitMaskSize: "contain",
};
const OUT_OF_STOCK_MESSAGE = "Some items are out of stock. Please remove them to checkout.";

export default function MiniCart({
    open,
    items,
    cartCount,
    summary,
    onClose,
    onIncrement,
    onDecrement,
    onRemove,
    loading = false,
    onCheckoutStart,
    onCheckoutEnd,
}) {
    const { t } = useI18n();
    const isEmpty = items.length === 0;
    const [itemPendingRemoval, setItemPendingRemoval] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);
    const resolveErrorMessage = (err) => {
        const fallbackMessage =
            err?.response?.data?.message ||
            err?.message ||
            t("cart.checkoutUnavailable", "Unable to checkout right now.");
        const normalizedMessage =
            typeof fallbackMessage === "string" ? fallbackMessage.toLowerCase() : "";

        if (
            fallbackMessage === OUT_OF_STOCK_MESSAGE ||
            normalizedMessage.includes("out of stock")
        ) {
            return t("cart.outOfStockNotice", OUT_OF_STOCK_MESSAGE);
        }

        return fallbackMessage;
    };

    const handleRequestRemove = (itemKey) => {
        setItemPendingRemoval(itemKey);
    };

    const handleCancelRemove = () => setItemPendingRemoval(null);

    const handleConfirmRemove = () => {
        if (!itemPendingRemoval) {
            return;
        }

        onRemove(itemPendingRemoval);
        setItemPendingRemoval(null);
    };

    const handleCheckout = async () => {
        if (isEmpty || submitting || loading) {
            return;
        }

        setSubmitting(true);
        setError(null);
        onCheckoutStart?.();

        try {
            const itemKeys = items.map((item) => item.key ?? item.id).filter(Boolean);

            if (itemKeys.length > 0) {
                await cartStore.actions.setSelections(itemKeys, true);
            }

            const draft = await draftCheckoutService.createFromCart();
            if (!draft?.token) {
                throw new Error(t("cart.draftMissingToken", "Failed to create draft checkout."));
            }

            router.visit(`/checkout?draft_token=${encodeURIComponent(draft.token)}`);
            onClose();
        } catch (err) {
            setError(resolveErrorMessage(err));
        } finally {
            setSubmitting(false);
            onCheckoutEnd?.();
        }
    };

    return (
        <Transition show={open} as={Fragment} appear>
            <Dialog as="div" className="relative z-[80]" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/40" />
                </TransitionChild>

                <div className="fixed inset-0 overflow-hidden">
                    <div className="absolute inset-0 flex justify-end">
                        <TransitionChild
                            as={Fragment}
                            enter="transform transition ease-in-out duration-300"
                            enterFrom="translate-x-full"
                            enterTo="translate-x-0"
                            leave="transform transition ease-in-out duration-300"
                            leaveFrom="translate-x-0"
                            leaveTo="translate-x-full"
                        >
                            <DialogPanel className="flex h-full w-full max-w-[456px] flex-col overflow-hidden bg-white shadow-2xl p-5">
                                <header className="flex items-center justify-between pt-[15px] pb-[25px]">
                                    <DialogTitle className="text-[18px] font-[500] text-dark">
                                        {t("cart.modalTitle", "Shopping cart")} ({cartCount})
                                    </DialogTitle>
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex h-9 w-9 items-center justify-center"
                                        aria-label={t("cart.closeModal", "Close cart")}
                                    >
                                        <img src={CloseButton} alt="Close" />
                                    </button>
                                </header>

                                <div className="flex-1 overflow-y-auto px-[5px]">
                                    {isEmpty ? (
                                        <div className="flex h-full flex-col items-center justify-center gap-4 border-t border-[#E6E6E6] pt-10 text-center">
                                            <img
                                                src={EmptyCartIllustration}
                                                alt={t(
                                                    "cart.noItemsAlt",
                                                    "Empty cart illustration"
                                                )}
                                                className="h-40 w-auto"
                                            />
                                            <p className="text-sm text-[#8C8C8C]">
                                                {t("cart.noItemsModal", "Your cart is empty.")}
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="space-y-[9px]">
                                            {items.map((item) => (
                                                <article
                                                    key={`modal_cart_${item.key}`}
                                                    className="flex gap-2 border-t border-[#E6E6E6] pt-[10px]"
                                                >
                                                    <div className="h-[100px] w-[100px] overflow-hidden">
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex flex-1 items-start justify-between">
                                                        <div className="flex flex-1 flex-col">
                                                            <div className="flex items-start justify-between ml-1">
                                                                <div>
                                                                    <h3 className="text-[14px] text-dark leading-[21px]">
                                                                        {item.name}
                                                                    </h3>
                                                                    <div className="mt-1 flex flex-wrap gap-1 text-[12px] text-[#808080] leading-[130%]">
                                                                        <span>
                                                                            {item.variantName}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <div className="mt-[10px] flex flex-wrap items-start flex-col justify-between gap-[10px]">
                                                                <QuantityControlButton
                                                                    quantity={item.quantity}
                                                                    onDecrement={() =>
                                                                        onDecrement(item.key)
                                                                    }
                                                                    onIncrement={() =>
                                                                        onIncrement(item.key)
                                                                    }
                                                                />
                                                                <div className="flex items-center">
                                                                    <div className="text-[16px] font-[500] text-dark leading-[150%] ml-1">
                                                                        {item.price_display}
                                                                    </div>
                                                                    {item.old_price_display ? (
                                                                        <div className="text-[14px] text-[#929FA5] leading-[20px] ml-[10px] line-through">
                                                                            {item.old_price_display}
                                                                        </div>
                                                                    ) : null}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRequestRemove(item.key)
                                                            }
                                                            className="text-gray-400 transition hover:text-primary"
                                                            aria-label={t(
                                                                "cart.removeItem",
                                                                "Remove item"
                                                            )}
                                                        >
                                                            <svg
                                                                xmlns="http://www.w3.org/2000/svg"
                                                                fill="none"
                                                                viewBox="0 0 24 24"
                                                                strokeWidth={1.5}
                                                                stroke="currentColor"
                                                                className="h-6 w-6"
                                                            >
                                                                <path
                                                                    strokeLinecap="round"
                                                                    strokeLinejoin="round"
                                                                    d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673A2.25 2.25 0 0115.916 21.75H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <footer className="py-5">
                                    {isEmpty ? (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                router.visit("/");
                                                onClose();
                                            }}
                                            className="flex w-full items-center justify-center gap-2 rounded-full border border-primary py-[15px] text-[16px] font-semibold text-primary transition hover:bg-primary hover:text-white"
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
                                    ) : (
                                        <>
                                            <div className="flex flex-col gap-4 text-[16px] text-dark">
                                                <div className="flex justify-between">
                                                    <span>
                                                        {t("cart.subtotalLabel", "Subtotal:")}
                                                    </span>
                                                    <span className="font-[600]">
                                                        {summary.formatted.subtotal}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between font-[500]">
                                                    <span>{t("cart.totalLabel", "Total:")}</span>
                                                    <span className="font-semibold">
                                                        {summary.formatted.total}
                                                    </span>
                                                </div>
                                            </div>
                                            {error ? (
                                                <div className="mt-2 text-sm text-red-600">
                                                    {error}
                                                </div>
                                            ) : null}
                                            <div className="mt-6 space-y-3">
                                                <button
                                                    type="button"
                                                    onClick={handleCheckout}
                                                    disabled={submitting || loading}
                                                    className="w-full rounded-full bg-primary py-[15px] text-[16px] font-[600] text-white transition hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    {submitting
                                                        ? t("cart.processing", "Processing...")
                                                        : t("cart.checkout", "Checkout")}{" "}
                                                    ({cartCount})
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        router.visit("/cart");
                                                        onClose();
                                                    }}
                                                    className="w-full rounded-full border border-primary bg-[#FFF4F4] py-[15px] text-[16px] font-[500] text-primary transition hover:bg-[#A8071A] hover:text-white hover:font-semibold"
                                                >
                                                    {t("cart.goToCart", "Go To Cart")}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </footer>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>

            <ConfirmationDialog
                open={Boolean(itemPendingRemoval)}
                onClose={handleCancelRemove}
                title={t(
                    "cart.confirmRemove.title",
                    "Are you sure you want to delete this item from your cart?"
                )}
                description={t(
                    "cart.confirmRemove.description",
                    "This item will be removed from your cart. Continue?"
                )}
                cancelLabel={t("cart.confirmRemove.cancel", "Cancel")}
                confirmLabel={t("cart.confirmRemove.delete", "Delete")}
                onConfirm={handleConfirmRemove}
            />
        </Transition>
    );
}
