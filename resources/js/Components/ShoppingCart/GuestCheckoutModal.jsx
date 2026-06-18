import Modal from "@/Components/Modal";
import { useI18n } from "@/Contexts/I18nContext";

export default function GuestCheckoutModal({
    open,
    items = [],
    onClose,
    onSignIn,
    onGuestCheckout,
    processing = false,
    errorMessage = null,
}) {
    const { t } = useI18n();
    const hasItems = Array.isArray(items) && items.length > 0;

    return (
        <Modal show={open} onClose={onClose} customMaxWidth="sm:max-w-[630px]">
            <div className="relative px-6 py-6 sm:px-8 sm:pt-10 sm:pb-3">
                <h2 className="text-[24px] font-[600] leading-[150%] text-gray-900 mb-[26px]">
                    {t("cart.guestCheckout.title", "Check Out")}
                </h2>

                <div className="mt-4 max-h-[360px] space-y-3 overflow-y-auto pr-1">
                    {hasItems ? (
                        items.map((item) => {
                            const meta = [item.variant_name, item.color, item.storage]
                                .filter(Boolean)
                                .join(" • ");

                            return (
                                <div key={item.id} className="flex gap-4">
                                    <div className="h-[78px] w-[78px] overflow-hidden rounded-[8px]">
                                        <img
                                            src={item.image}
                                            alt={item.product_name}
                                            className="h-full w-full object-cover"
                                        />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[16px] font-medium leading-[150%] text-gray-900 mb-2">
                                            {item.product_name}
                                        </p>
                                        {meta ? (
                                            <p className="text-[12px] leading-[150%] text-gray-500">
                                                {meta}
                                            </p>
                                        ) : null}
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        <p className="rounded-[10px] bg-[#FAFAFA] px-3 py-4 text-[14px] text-[#8C8C8C]">
                            {t(
                                "cart.guestCheckout.noItems",
                                "Your selected items will appear here."
                            )}
                        </p>
                    )}
                </div>

                {errorMessage ? (
                    <p className="mt-3 text-[13px] leading-[150%] text-[#D71E28]">{errorMessage}</p>
                ) : null}

                <div className="mt-[9px] py-4 space-y-4">
                    <button
                        type="button"
                        onClick={onSignIn}
                        disabled={processing}
                        className={`inline-flex h-[52px] w-full items-center justify-center rounded-full text-[16px] font-medium transition ${
                            processing
                                ? "cursor-not-allowed bg-[#F5B5B9] text-white"
                                : "bg-primary text-white hover:bg-secondary"
                        }`}
                    >
                        {t("cart.guestCheckout.signIn", "Sign in to check out")}
                    </button>
                    <button
                        type="button"
                        onClick={onGuestCheckout}
                        disabled={processing || !hasItems}
                        className={`inline-flex h-[52px] w-full items-center justify-center rounded-full text-[16px] font-medium transition ${
                            processing || !hasItems
                                ? "cursor-not-allowed border border-[#E6E6E6] bg-[#F7F7F7] text-[#B3B3B3]"
                                : "border border-primary bg-white text-primary hover:bg-[#FFF5F6]"
                        }`}
                    >
                        {processing
                            ? t("cart.guestCheckout.processing", "Preparing checkout…")
                            : t("cart.guestCheckout.guestCta", "Check out as guest")}
                    </button>
                </div>
            </div>
        </Modal>
    );
}
