import axios from "axios";
import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useEffect, useMemo, useState } from "react";
import ProductPrimarySection from "@/Components/Products/Show/ProductPrimarySection";

export default function ProductQuickView({ product, open, onClose }) {
    const [fetchedProduct, setFetchedProduct] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState(null);

    const productId = product?.id !== undefined && product?.id !== null ? product.id : null;

    const quickViewUrl = useMemo(() => {
        if (!productId) {
            return null;
        }

        if (typeof route === "function") {
            return route("product.quick-view", { product: productId });
        }

        return `/products/${productId}/quick-view`;
    }, [productId]);

    useEffect(() => {
        if (!open) {
            return;
        }

        if (!quickViewUrl) {
            setErrorMessage("Product information is unavailable.");
            setFetchedProduct(null);
            return;
        }

        let isMounted = true;
        setIsLoading(true);
        setErrorMessage(null);

        axios
            .get(quickViewUrl)
            .then((response) => {
                if (!isMounted) {
                    return;
                }
                setFetchedProduct(response?.data?.product ?? null);
            })
            .catch((error) => {
                if (!isMounted) {
                    return;
                }

                if (axios.isCancel?.(error)) {
                    return;
                }

                setErrorMessage(
                    error?.response?.status === 404
                        ? "Product not found."
                        : "Unable to load product information. Please try again."
                );
                setFetchedProduct(null);
            })
            .finally(() => {
                if (isMounted) {
                    setIsLoading(false);
                }
            });
        return () => {
            isMounted = false;
        };
    }, [open, quickViewUrl]);

    if (!open) {
        return null;
    }

    return (
        <Transition show={open} as={Fragment} appear>
            <Dialog as="div" className="relative z-[70]" onClose={onClose}>
                <Transition.Child
                    as={Fragment}
                    enter="ease-out duration-200"
                    enterFrom="opacity-0"
                    enterTo="opacity-100"
                    leave="ease-in duration-150"
                    leaveFrom="opacity-100"
                    leaveTo="opacity-0"
                >
                    <div className="fixed inset-0 bg-black/50" />
                </Transition.Child>

                <div className="fixed inset-0 overflow-y-auto">
                    <div className="flex min-h-full items-center justify-center p-4 sm:p-6 lg:p-10 lg:!pt-[60px]">
                        <Transition.Child
                            as={Fragment}
                            enter="ease-out duration-200"
                            enterFrom="opacity-0 scale-95 translate-y-4"
                            enterTo="opacity-100 scale-100 translate-y-0"
                            leave="ease-in duration-150"
                            leaveFrom="opacity-100 scale-100 translate-y-0"
                            leaveTo="opacity-0 scale-95 translate-y-4"
                        >
                            <Dialog.Panel className="relative w-full max-w-[1320px] rounded-[8px] bg-white shadow-2xl">
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className="absolute z-10 flex h-[45px] w-[45px] items-center justify-center rounded-full right-6 top-6 sm:right-9 sm:top-9 border border-gray-200 bg-white text-gray-500
                                    lg:right-0 lg:-top-[54px] lg:bg-[#FFFFFF1F] lg:text-[#FFFFFF] lg:border-0 transition hover:text-gray-800"
                                    aria-label="Close quick view"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.6}
                                        stroke="currentColor"
                                        className="h-[25px] w-[25px]"
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M6 18L18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>

                                <div className="max-h-[85vh] overflow-y-auto p-4 sm:p-6 lg:p-10">
                                    {isLoading && (
                                        <div className="flex min-h-[300px] items-center justify-center text-sm text-gray-500">
                                            Loading product...
                                        </div>
                                    )}

                                    {!isLoading && errorMessage && (
                                        <div className="flex min-h-[300px] items-center justify-center text-center text-sm text-red-500">
                                            {errorMessage}
                                        </div>
                                    )}

                                    {!isLoading && !errorMessage && fetchedProduct && (
                                        <ProductPrimarySection
                                            product={fetchedProduct}
                                            showStickyBar={false}
                                        />
                                    )}
                                </div>
                            </Dialog.Panel>
                        </Transition.Child>
                    </div>
                </div>
            </Dialog>
        </Transition>
    );
}
