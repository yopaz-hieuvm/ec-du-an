import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react";

export default function Modal({
    children,
    show = false,
    maxWidth = "2xl",
    closeable = true,
    customMaxWidth,
    onClose = () => {},
    showClose = true,
}) {
    const close = () => {
        if (closeable) {
            onClose();
        }
    };

    const maxWidthClass = {
        sm: "sm:max-w-sm",
        md: "sm:max-w-md",
        lg: "sm:max-w-lg",
        xl: "sm:max-w-xl",
        "2xl": "sm:max-w-2xl",
        "3xl": "sm:max-w-3xl",
        "4xl": "sm:max-w-4xl",
    }[maxWidth];

    const widthClass = customMaxWidth ?? maxWidthClass;

    return (
        <Transition show={show} leave="duration-200">
            <Dialog
                as="div"
                id="modal"
                className="fixed inset-0 z-50 flex transform items-center justify-center overflow-y-auto px-4 py-6 transition-all sm:px-0"
                onClose={close}
            >
                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="absolute inset-0 bg-black/60" />
                </TransitionChild>

                <TransitionChild
                    enter="ease-out duration-300"
                    enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                    enterTo="opacity-100 translate-y-0 sm:scale-100"
                    leave="ease-in duration-200"
                    leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                    leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                >
                    <DialogPanel
                        className={`relative mb-6 max-h-[calc(100vh-48px)] transform overflow-visible rounded-[16px] bg-white shadow-xl transition-all sm:mx-auto sm:w-full ${widthClass ?? ""}`}
                    >
                        {showClose && closeable ? (
                            <button
                                type="button"
                                onClick={close}
                                aria-label="Close"
                                className="hidden absolute right-0 -top-12 -translate-y-2 z-10 lg:flex h-11 w-11 items-center justify-center rounded-full bg-white-[12%] text-white shadow-[0_6px_16px_rgba(0,0,0,0.18)] transition hover:bg-[#6c6c6f] focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                            >
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    className="h-[25px] w-[25px"
                                >
                                    <path d="M6 6l12 12M6 18L18 6" />
                                </svg>
                            </button>
                        ) : null}
                        <div className="relative overflow-hidden rounded-[16px]">
                            <div className="max-h-[calc(100vh-140px)] overflow-y-auto">
                                {children}
                            </div>
                        </div>
                    </DialogPanel>
                </TransitionChild>
            </Dialog>
        </Transition>
    );
}
