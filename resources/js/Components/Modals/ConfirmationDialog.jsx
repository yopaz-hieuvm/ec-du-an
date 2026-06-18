import { Dialog, DialogPanel, DialogTitle, Transition, TransitionChild } from "@headlessui/react";
import { Fragment } from "react";

export default function ConfirmationDialog({
    open,
    title,
    description,
    cancelLabel = "Cancel",
    confirmLabel = "Confirm",
    onConfirm,
    onCancel,
    onClose,
    cancelButtonClassName = "flex-1 rounded-full bg-[#F2F2F2] px-[24px] py-[10px] text-xs leading-[130%] font-semibold text-gray-500 transition hover:bg-[#E5E5E5]",
    confirmButtonClassName = "flex-1 rounded-full bg-primary px-[24px] py-[10px] text-xs leading-[130%] font-semibold text-white transition hover:bg-[#b50d1b]",
}) {
    const handleCancel = () => {
        if (onCancel) {
            onCancel();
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
            <Dialog as="div" className="relative z-[90]" onClose={onClose ?? onCancel}>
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

                <div className="fixed inset-0 flex items-center justify-center px-4">
                    <TransitionChild
                        as={Fragment}
                        enter="ease-out duration-200"
                        enterFrom="opacity-0 scale-95"
                        enterTo="opacity-100 scale-100"
                        leave="ease-in duration-150"
                        leaveFrom="opacity-100 scale-100"
                        leaveTo="opacity-0 scale-95"
                    >
                        <DialogPanel className="w-full max-w-[438px] rounded-[16px] bg-white px-[32px] py-[30px] text-center shadow-xl">
                            {title ? (
                                <DialogTitle className="text-[16px] font-medium text-gray-900 leading-[150%] max-w-[280px] mx-auto">
                                    {title}
                                </DialogTitle>
                            ) : null}
                            {description ? (
                                <p className="mt-4 text-sm text-gray-400">{description}</p>
                            ) : null}
                            <div className="mt-[32px] flex gap-[20px]">
                                <button
                                    type="button"
                                    onClick={handleCancel}
                                    className={cancelButtonClassName}
                                >
                                    {cancelLabel}
                                </button>
                                <button
                                    type="button"
                                    onClick={handleConfirm}
                                    className={confirmButtonClassName}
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
