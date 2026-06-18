import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react";
import { Fragment } from "react";

export default function BottomSheetDialog({
    open,
    title,
    onClose,
    onCancel,
    onConfirm,
    cancelLabel = "Cancel",
    confirmLabel = "Done",
    confirmDisabled = false,
    children,
}) {
    const handleCancel = () => {
        if (onCancel) {
            onCancel();
            return;
        }

        if (onClose) {
            onClose();
        }
    };

    const handleConfirm = () => {
        if (onConfirm) {
            onConfirm();
        }
    };

    return (
        <Transition show={open} as={Fragment} appear>
            <Dialog as="div" className="relative z-[90]" onClose={onClose}>
                <TransitionChild
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/30" />
                </TransitionChild>

                <div className="fixed inset-0 flex items-end justify-center">
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0 translate-y-8"
                        enterTo="opacity-100 translate-y-0"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100 translate-y-0"
                        leaveTo="opacity-0 translate-y-8"
                    >
                        <DialogPanel className="w-full max-w-[520px] rounded-t-[20px] bg-white px-5 pb-[calc(env(safe-area-inset-bottom,0px)+24px)] pt-4 shadow-[0_-6px_20px_rgba(0,0,0,0.12)]">
                            {title ? (
                                <h2 className="text-center text-base font-semibold text-gray-700">
                                    {title}
                                </h2>
                            ) : null}

                            <div className="mt-4">{children}</div>

                            <div className="mt-6 flex gap-3">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className="flex-1 rounded-full bg-[#F2F2F2] px-6 py-3 text-sm font-medium text-gray-500 transition hover:bg-[#E5E5E5]"
                                >
                                    {cancelLabel}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirm}
                                    className="flex-1 rounded-full bg-primary px-6 py-3 text-sm font-medium text-white transition hover:bg-[#b50d1b]"
                                    disabled={confirmDisabled}
                                >
                                    {confirmLabel}
                                </button>
                            </div>
                        </DialogPanel>
                    </TransitionChild>
                </div>
            </Dialog>
        </Transition>
    );
}
