import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { Fragment } from "react";
import { router } from "@inertiajs/react";
import CloseButton from "@/assets/icons/close-button.svg";
import { useI18n } from "@/Contexts/I18nContext";

const resolveProductHref = (item) => {
    if (!item) {
        return null;
    }

    if (item.url) {
        return item.url;
    }

    if (item.href) {
        return item.href;
    }

    return null;
};

export default function WishlistModal({ open, items = [], onClose, onRemove, onViewWishlist }) {
    const { t } = useI18n();
    const itemCount = items.length;
    const viewWishlistDisabled = itemCount === 0;
    const wishlistTitle = t("wishlist.modal.title", {
        fallback: "Wishlist ({{count}})",
        values: { count: itemCount },
    });
    const closeWishlistLabel = t("wishlist.modal.closeAria", "Close wishlist");
    const closeLabel = t("wishlist.modal.closeAlt", "Close");
    const emptyTitle = t("wishlist.modal.empty.title", "Your wishlist is empty");
    const emptyDescription = t(
        "wishlist.modal.empty.description",
        "Tap the heart on any product to save it for later."
    );
    const viewProductLabel = t("wishlist.modal.viewProduct", "View product");
    const viewWishlistLabel = t("wishlist.modal.goToWishlist", "Go to wishlist");
    const continueShoppingLabel = t("wishlist.modal.continueShopping", "Continue shopping");
    const removeLabel = t("wishlist.removeLabel", "Remove");

    const handleViewProduct = (item) => {
        const href = resolveProductHref(item);
        if (!href) {
            return;
        }

        onClose?.();
        router.visit(href);
    };

    return (
        <Transition show={open} as={Fragment} appear>
            <Dialog as="div" className="relative z-[75]" onClose={onClose}>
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
                            <DialogPanel className="flex h-full w-full max-w-[420px] flex-col overflow-hidden bg-white shadow-2xl">
                                <header className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
                                    <DialogTitle className="text-lg font-semibold text-gray-900">
                                        {wishlistTitle}
                                    </DialogTitle>
                                    <button
                                        type="button"
                                        onClick={onClose}
                                        className="flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-gray-100"
                                        aria-label={closeWishlistLabel}
                                    >
                                        <img
                                            src={CloseButton}
                                            alt={closeLabel}
                                            className="h-5 w-5"
                                        />
                                    </button>
                                </header>

                                <div className="flex-1 overflow-y-auto px-5 py-4">
                                    {itemCount === 0 ? (
                                        <div className="flex h-full flex-col items-center justify-center text-center text-sm text-gray-500">
                                            <p className="font-medium text-gray-900">
                                                {emptyTitle}
                                            </p>
                                            <p className="text-gray-500">{emptyDescription}</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-4">
                                            {items.map((item) => (
                                                <article
                                                    key={item.key}
                                                    className="flex gap-3 rounded-2xl border border-gray-100 p-3 shadow-sm"
                                                >
                                                    <button
                                                        type="button"
                                                        onClick={() => handleViewProduct(item)}
                                                        className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-50"
                                                        aria-label={t(
                                                            "wishlist.modal.viewProductAria",
                                                            {
                                                                fallback: "View {{name}}",
                                                                values: { name: item.name },
                                                            }
                                                        )}
                                                    >
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </button>

                                                    <div className="flex flex-1 flex-col">
                                                        <button
                                                            type="button"
                                                            onClick={() => handleViewProduct(item)}
                                                            className="text-left text-sm font-semibold text-gray-900 transition hover:text-primary"
                                                        >
                                                            {item.name}
                                                        </button>
                                                        {item.price_display ? (
                                                            <p className="text-base font-semibold text-primary">
                                                                {item.price_display}
                                                            </p>
                                                        ) : null}
                                                        {item.old_price_display ? (
                                                            <p className="text-xs text-gray-400 line-through">
                                                                {item.old_price_display}
                                                            </p>
                                                        ) : null}
                                                        <div className="mt-auto flex gap-2">
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleViewProduct(item)
                                                                }
                                                                className="text-xs font-semibold text-primary underline-offset-2 hover:underline"
                                                            >
                                                                {viewProductLabel}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => onRemove?.(item.key)}
                                                                className="text-xs font-semibold text-gray-500 hover:text-gray-700"
                                                            >
                                                                {removeLabel}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </article>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <footer className="border-t border-gray-100 px-5 py-4">
                                    <div className="flex flex-col gap-3">
                                        <button
                                            type="button"
                                            onClick={() => onViewWishlist?.()}
                                            disabled={viewWishlistDisabled}
                                            className={`flex w-full items-center justify-center rounded-full px-5 py-3 text-sm font-semibold transition ${
                                                viewWishlistDisabled
                                                    ? "cursor-not-allowed bg-gray-200 text-gray-400"
                                                    : "bg-primary text-white hover:bg-secondary"
                                            }`}
                                        >
                                            {viewWishlistLabel}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={onClose}
                                            className="flex w-full items-center justify-center rounded-full border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                                        >
                                            {continueShoppingLabel}
                                        </button>
                                    </div>
                                </footer>
                            </DialogPanel>
                        </TransitionChild>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
