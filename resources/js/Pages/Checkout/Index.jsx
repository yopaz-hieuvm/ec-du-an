import { Head, usePage, router } from "@inertiajs/react";
import { useCallback, useEffect, useMemo, useState } from "react";
import ShippingOptions from "@/Components/CheckOut/ShippingOptions";
import OrderSummary from "@/Components/CheckOut/OrderSummary";
import PaymentMethod from "@/Components/CheckOut/PaymentMethod";
import ShippingInformation, { NEW_ADDRESS_OPTION } from "@/Components/CheckOut/ShippingInfomation";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import { useI18n } from "@/Contexts/I18nContext";
import useCheckoutAddress from "./hooks/useCheckoutAddress";
import useCheckoutPreview from "./hooks/useCheckoutPreview";
import usePlaceOrderPayload from "./hooks/usePlaceOrderPayload";
import usePlaceOrder from "./hooks/usePlaceOrder";
import AdditionalInfo from "./components/AdditionalInfo";
import MobileSummaryCard from "./components/MobileSummaryCard";
import CheckoutQRModal from "./components/CheckoutQRModal";
import useCheckoutOptions from "./hooks/useCheckoutOptions";
import useCheckoutTotals from "./hooks/useCheckoutTotals";
import couponIcon from "@/assets/icons/coupon.svg";
import chevronRight from "@/assets/icons/chevron-right.svg";
import CouponSection from "@/Components/CheckOut/CouponSection";
import MobileCouponOverlay from "./components/MobileCouponOverlay";
import { hasValidationErrors, validateCheckoutForm } from "./CheckoutSchema";
import checkoutService from "@/services/checkoutService";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function CheckoutIndex({ provinces: initialProvinces = [], draftCheckout = null }) {
    const { props } = usePage();
    const savedAddressesProp = props?.savedAddresses;
    const savedAddresses = useMemo(() => savedAddressesProp ?? [], [savedAddressesProp]);
    const { t } = useI18n();
    const { countries, localizedPaymentGroups, localizedShippingOptions, shippingLabelText } =
        useCheckoutOptions(t);

    const [selectedShippingCode, setSelectedShippingCode] = useState("fake");
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(
        props?.defaultPaymentMethod ?? null
    );
    const [formErrors, setFormErrors] = useState({});
    const [paymentMethodError] = useState(null);
    const [shippingMethodError] = useState(null);
    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [orderError, setOrderError] = useState(null);
    const [lastSubmittedValues, setLastSubmittedValues] = useState(null);
    const [showMobileCoupons, setShowMobileCoupons] = useState(false);

    const isReactNativeWebView = useMemo(
        () => typeof window !== "undefined" && !!window.ReactNativeWebView,
        []
    );

    const {
        customerInfo,
        setCustomerInfo,
        addressSelection,
        selectedSavedAddress,
        handleAddressSelectionChange,
        provinceOptions,
        provinceError,
        loadingProvinces,
    } = useCheckoutAddress({
        savedAddresses,
        countries,
        initialProvinces,
        provinceErrorMessage: t(
            "checkout.errors.provinceLoad",
            "Unable to load provinces for the selected country."
        ),
        newAddressOptionValue: NEW_ADDRESS_OPTION,
    });

    const checkoutItems = useMemo(() => draftCheckout?.items ?? [], [draftCheckout]);
    const checkoutSellers = useMemo(() => draftCheckout?.sellers ?? [], [draftCheckout]);

    const basePayload = useMemo(() => {
        const cartItemIds = checkoutItems
            .map((item) => item?.cart_item_id)
            .filter((id) => Number.isInteger(id));

        return {
            items: checkoutItems.map((item) => ({
                variant_id: item.variant_id,
                quantity: Number(item.quantity ?? 1),
            })),
            ...(cartItemIds.length > 0 ? { cart_item_ids: cartItemIds } : {}),
            customer: {
                type: props?.customerType ?? (props?.auth?.user ? "user" : "guest"),
                name: customerInfo?.name ?? "",
                phone: customerInfo?.phone ?? "",
                phone_country_code: customerInfo?.phone_country_code ?? undefined,
                email: customerInfo?.email ?? undefined,
                register_account: Boolean(customerInfo?.register_account),
                register_password: customerInfo?.register_password ?? undefined,
                register_password_confirmation:
                    customerInfo?.register_password_confirmation ?? undefined,
                notes: customerInfo?.notes ?? undefined,
            },
            shipping_address: {
                province: customerInfo?.province ?? null,
                province_id: customerInfo?.province_id ?? null,
                province_code: customerInfo?.province_code ?? null,
                district: customerInfo?.district ?? null,
                district_id: customerInfo?.district_id ?? null,
                district_code: customerInfo?.district_code ?? null,
                commune: customerInfo?.precinct ?? null,
                commune_id: customerInfo?.precinct_id ?? null,
                commune_code: customerInfo?.precinct_code ?? null,
                post_office: customerInfo?.post_office ?? null,
                address_line: customerInfo?.address_line ?? "",
                country: customerInfo?.country_code ?? undefined,
            },
            shipping: {
                provider: selectedShippingCode,
                method: "Standard",
                service_code: customerInfo?.shipping_service_code ?? undefined,
            },
            payment: {
                method: selectedPaymentMethod,
                return_url: props?.paymentReturnUrl,
                cancel_url: props?.paymentCancelUrl,
            },
        };
    }, [
        checkoutItems,
        props?.auth?.user,
        props?.customerType,
        props?.paymentCancelUrl,
        props?.paymentReturnUrl,
        customerInfo,
        selectedPaymentMethod,
        selectedShippingCode,
    ]);

    const { previewTotals, summaryDisplay, priceChecksum } = useCheckoutPreview({
        payload: basePayload,
    });

    const fallbackSummaryDisplay = useMemo(() => {
        const totals = draftCheckout?.totals;

        if (!totals) {
            return null;
        }

        const subtotal = totals.subtotal_formatted ?? totals.subtotal ?? null;
        const grandTotal = totals.grand_total_formatted ?? totals.grand_total ?? subtotal ?? null;

        return {
            items_subtotal: subtotal,
            shipping_fee: null,
            grand_total: grandTotal,
        };
    }, [draftCheckout?.totals]);

    const {
        sellers,
        totalQuantity,
        subtotalLabel,
        shippingCostDisplay,
        grandTotalLabel,
        qrAmountLabel,
        selectedShippingLabel,
    } = useCheckoutTotals({
        draftCheckout,
        checkoutItems,
        checkoutSellers,
        summaryDisplay,
        fallbackSummaryDisplay,
        localizedShippingOptions,
        selectedShippingCode,
    });
    const previewStatus = previewTotals?.status;

    const { payload: placeOrderPayload } = usePlaceOrderPayload({
        basePayload,
        priceChecksum,
    });

    const {
        placeOrder,
        placing: placingOrder,
        qrPayment,
        clearQrPayment,
        error: placeOrderError,
        fieldErrors,
    } = usePlaceOrder({
        payload: placeOrderPayload,
    });

    useEffect(() => {
        const checkoutNumber = qrPayment?.checkoutNumber;
        if (!checkoutNumber) return;

        let cancelled = false;

        const poll = async () => {
            try {
                const data = await checkoutService.find(checkoutNumber);
                if (cancelled) return;

                const paymentStatus = String(data?.payment_status ?? "")
                    .trim()
                    .toLowerCase();

                if (paymentStatus && paymentStatus !== "pending") {
                    router.visit(route("checkout.status", { checkout: checkoutNumber }));
                    return;
                }
            } catch (error) {
                console.log(error);
            }

            if (!cancelled) {
                setTimeout(poll, 5000);
            }
        };

        poll();

        return () => {
            cancelled = true;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [qrPayment?.checkoutNumber, router]);

    useEffect(() => {
        if (!hasSubmitted || !formErrors || Object.keys(formErrors).length === 0) {
            return;
        }

        const hasValueChangedSinceSubmit = (field) => {
            if (!lastSubmittedValues) {
                return true;
            }

            return (customerInfo?.[field] ?? "") !== (lastSubmittedValues?.[field] ?? "");
        };

        const isFieldValid = (field) => {
            switch (field) {
                case "name":
                    return Boolean(customerInfo?.name?.trim());
                case "email": {
                    const email = customerInfo?.email?.trim() ?? "";
                    return Boolean(email) && EMAIL_PATTERN.test(email);
                }
                case "phone":
                    return Boolean(customerInfo?.phone?.trim());
                case "province_code":
                    return Boolean(customerInfo?.province_code);
                case "district_code":
                    return Boolean(customerInfo?.district_code);
                case "precinct_code":
                    return Boolean(customerInfo?.precinct_code);
                case "address_line":
                    return Boolean(customerInfo?.address_line?.trim());
                case "register_password":
                    return !customerInfo?.register_account
                        ? true
                        : Boolean(customerInfo?.register_password?.trim()?.length >= 8);
                case "register_password_confirmation": {
                    if (!customerInfo?.register_account) return true;
                    const password = customerInfo?.register_password?.trim() ?? "";
                    const confirm = customerInfo?.register_password_confirmation?.trim() ?? "";
                    return Boolean(confirm) && password === confirm;
                }
                default:
                    return false;
            }
        };

        let hasChanges = false;
        const nextErrors = { ...formErrors };

        Object.keys(formErrors).forEach((field) => {
            if (hasValueChangedSinceSubmit(field) && isFieldValid(field)) {
                delete nextErrors[field];
                hasChanges = true;
            }
        });

        if (hasChanges) {
            setFormErrors(nextErrors);
        }
    }, [customerInfo, formErrors, hasSubmitted, lastSubmittedValues]);

    const handleCheckout = useCallback(async () => {
        setLastSubmittedValues(customerInfo ? { ...customerInfo } : {});
        setHasSubmitted(true);

        const nextErrors = validateCheckoutForm(customerInfo ?? {}, t);
        setFormErrors(nextErrors);
        if (hasValidationErrors(nextErrors)) {
            return;
        }

        setOrderError(null);
        const response = await placeOrder();
        const nextAction = response?.next_action;

        if (!nextAction) {
            return;
        }

        switch (nextAction.type) {
            case "inertia":
                router.visit(route(nextAction.route, nextAction.params || {}));
                break;
            case "redirect":
                if (nextAction.url) {
                    window.location.assign(nextAction.url);
                }
                break;
            case "qr":
                // QR modal is already handled by hook state
                break;
            case "none":
            default:
                break;
        }
    }, [customerInfo, placeOrder, t]);

    const appNameLabel = useMemo(() => props?.appName ?? "MetMall", [props?.appName]);
    const noop = useCallback(() => { }, []);
    const openMobileCoupons = useCallback(() => setShowMobileCoupons(true), []);
    const closeMobileCoupons = useCallback(() => setShowMobileCoupons(false), []);

    const pageTitle = t("checkout.pageTitle", "Shopping - Checkout");
    const layoutTitle = t("checkout.layoutTitle", "Checkout");
    const breadcrumbs = useMemo(
        () => [
            { label: t("breadcrumbs.home", "Home"), href: "/" },
            { label: t("checkout.breadcrumb.cart", "Shopping Cart"), href: route("cart.index") },
            { label: layoutTitle },
        ],
        [layoutTitle, t]
    );

    useEffect(() => {
        const dispatchStickyVisibility = () => {
            if (typeof window === "undefined") return;
            const isMobile = window.innerWidth < 1024;
            window.dispatchEvent(
                new CustomEvent("product-sticky-visibility", { detail: isMobile })
            );
        };

        dispatchStickyVisibility();
        window.addEventListener("resize", dispatchStickyVisibility);

        return () => {
            window.removeEventListener("resize", dispatchStickyVisibility);
            if (typeof window !== "undefined") {
                window.dispatchEvent(
                    new CustomEvent("product-sticky-visibility", { detail: false })
                );
            }
        };
    }, []);

    useEffect(() => {
        if (!fieldErrors || Object.keys(fieldErrors).length === 0) {
            return;
        }
        setFormErrors((prev) => ({
            ...prev,
            ...fieldErrors,
        }));
    }, [fieldErrors]);

    useEffect(() => {
        setOrderError(placeOrderError ?? null);
    }, [placeOrderError]);

    return (
        <>
            <Head title={pageTitle} />
            <StorefrontLayout
                title={layoutTitle}
                wrapperClassName="text-[#1A1A1A] overflow-x-hidden"
                breadcrumbs={breadcrumbs}
                footerClassName="pb-[70px] lg:pb-0"
                footerNewsletterClassName={`${isReactNativeWebView ? "pb-[100px]" : ""}`}
            >
                <main className="mx-auto flex w-full max-w-[1320px] bg-white flex-col gap-[48px] px-4 pb-32 pt-7 lg:flex-row lg:items-start lg:gap-10 lg:px-6 lg:pb-20">
                    <section className="flex-1 space-y-4 lg:space-y-10 lg:max-w-[57.7%]">
                        <div className="rounded-[6px] border border-[#E6E6E6] p-4 lg:rounded-none lg:border-0 lg:p-0">
                            <ShippingInformation
                                value={customerInfo}
                                onChange={setCustomerInfo}
                                provinces={provinceOptions}
                                provincesLoading={loadingProvinces}
                                provinceError={provinceError}
                                countries={countries}
                                errors={formErrors}
                                savedAddresses={savedAddresses}
                                selectedAddressId={addressSelection}
                                onSelectAddress={handleAddressSelectionChange}
                                selectedSavedAddress={selectedSavedAddress}
                                selectedShipping={selectedShippingCode}
                            />
                        </div>

                        {sellers.length > 0 ? (
                            <div className="lg:hidden space-y-3">
                                {previewStatus === "calculating" ? (
                                    <div className="h-32 rounded-[8px] border border-[#E6E6E6] bg-gray-100 animate-pulse" />
                                ) : (
                                    <OrderSummary
                                        sellers={sellers}
                                        subtotalDisplay={subtotalLabel}
                                        shippingDisplay={shippingCostDisplay}
                                        totalDisplay={grandTotalLabel}
                                        incrementItem={noop}
                                        decrementItem={noop}
                                        quantityControlsDisabled={true}
                                        shippingLabel={selectedShippingLabel}
                                        showTotals={false}
                                        showTitle={false}
                                    />
                                )}
                            </div>
                        ) : null}

                        <div className="lg:hidden rounded-[6px] border border-[#E6E6E6] p-4">
                            <AdditionalInfo
                                t={t}
                                notes={customerInfo.notes}
                                onNotesChange={(notes) =>
                                    setCustomerInfo((previous) => ({
                                        ...previous,
                                        notes,
                                    }))
                                }
                                className="flex flex-col gap-5 text-[#1A1A1A]"
                                titleClassName="text-[16px] lg:text-[24px]"
                                labelClassName="text-[12px]"
                                textareaClassName="text-[12px]"
                                noticeClassName="text-[12px]"
                            />
                        </div>

                        <div className="lg:hidden rounded-[6px] border border-[#E6E6E6] p-4 text-dark sm:p-6">
                            <ShippingOptions
                                shippingOptions={localizedShippingOptions}
                                selectedShipping={selectedShippingCode}
                                onSelectShipping={setSelectedShippingCode}
                                errorMessage={shippingMethodError}
                            />
                        </div>
                        {/* Checkbox here */}
                        <div className="lg:hidden rounded-[6px] border border-[#E6E6E6] p-4 text-dark sm:p-6">
                            <PaymentMethod
                                paymentGroups={localizedPaymentGroups}
                                setSelectedPaymentMethod={setSelectedPaymentMethod}
                                selectedPaymentMethod={selectedPaymentMethod}
                                errorMessage={paymentMethodError}
                            />
                        </div>

                        <div className="lg:hidden">
                            <div
                                role="button"
                                tabIndex={0}
                                onClick={openMobileCoupons}
                                onKeyDown={(event) => {
                                    if (event.key === "Enter" || event.key === " ") {
                                        event.preventDefault();
                                        openMobileCoupons();
                                    }
                                }}
                                className="h-[42px] flex items-center gap-2 rounded-[8px] border border-dashed [border-dasharray:2_2] border-[#A8071A] bg-white px-3 py-2 cursor-pointer"
                            >
                                <div className="flex items-center gap-[10px]">
                                    <img src={couponIcon} alt="Coupons" className="h-6 w-6" />
                                    <span className="text-sm font-medium text-[#A8071A]">
                                        {t("checkout.coupon.sectionTitle", "Coupons")}
                                    </span>
                                </div>
                                <img
                                    src={chevronRight}
                                    alt=""
                                    className="h-4 w-4 flex-shrink-0 ml-auto"
                                />
                            </div>
                            <MobileSummaryCard
                                t={t}
                                subtotalLabel={subtotalLabel}
                                shippingLabelText={shippingLabelText}
                                shippingCostDisplay={shippingCostDisplay}
                                grandTotalLabel={grandTotalLabel}
                            />
                        </div>

                        <div className="hidden lg:block">
                            <PaymentMethod
                                paymentGroups={localizedPaymentGroups}
                                setSelectedPaymentMethod={setSelectedPaymentMethod}
                                selectedPaymentMethod={selectedPaymentMethod}
                                errorMessage={paymentMethodError}
                                className="hidden lg:block"
                            />
                        </div>

                        <div className="hidden flex-col gap-5 text-[#1A1A1A] lg:flex">
                            <AdditionalInfo
                                t={t}
                                notes={customerInfo.notes}
                                onNotesChange={(notes) =>
                                    setCustomerInfo((previous) => ({
                                        ...previous,
                                        notes,
                                    }))
                                }
                                className="flex flex-col gap-5"
                                titleClassName="text-[16px] lg:text-[24px]"
                                textareaClassName="text-[14px]"
                                noticeClassName="text-[14px]"
                            />
                        </div>
                    </section>

                    <aside className="w-full space-y-10 lg:max-w-[39.3%] hidden lg:block">
                        <ShippingOptions
                            shippingOptions={localizedShippingOptions}
                            selectedShipping={selectedShippingCode}
                            onSelectShipping={setSelectedShippingCode}
                            errorMessage={shippingMethodError}
                        />

                        {sellers.length > 0 ? (
                            <div className="hidden lg:block">
                                {previewStatus === "calculating" ? (
                                    <div className="h-40 rounded-[10px] border border-[#E6E6E6] bg-gray-100 animate-pulse" />
                                ) : (
                                    <OrderSummary
                                        sellers={sellers}
                                        subtotalDisplay={subtotalLabel}
                                        shippingDisplay={shippingCostDisplay}
                                        totalDisplay={grandTotalLabel}
                                        incrementItem={noop}
                                        decrementItem={noop}
                                        quantityControlsDisabled={true}
                                        shippingLabel={selectedShippingLabel}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="rounded-[8px] border border-dashed border-[#E6E6E6] p-6 text-center text-sm text-[#808080]">
                                {t(
                                    "checkout.messages.emptyCart",
                                    "Your cart is empty. Add products to proceed with checkout."
                                )}
                            </div>
                        )}
                        <CouponSection t={t} toggleCouponForm />

                        {orderError ? (
                            <p className="mb-3 text-sm text-[#D71E28]">{orderError}</p>
                        ) : null}
                        <button
                            type="button"
                            onClick={handleCheckout}
                            disabled={placingOrder}
                            className={`hidden w-full items-center justify-center rounded-full px-6 py-4 text-[16px] font-[600] transition lg:inline-flex ${placingOrder
                                ? "cursor-not-allowed bg-[#E6E6E6] text-[#9E9E9E]"
                                : "bg-[#D71E28] text-white hover:bg-[#a8071a]"
                                }`}
                        >
                            {placingOrder
                                ? t("checkout.actions.processing", "Processing...")
                                : t("checkout.actions.checkout", {
                                    fallback: "Checkout ({{count}})",
                                    values: { count: totalQuantity },
                                })}
                        </button>
                    </aside>
                </main>

                <div className="fixed inset-x-0 bottom-0 z-30 w-full max-w-full overflow-hidden border-t border-[#E6E6E6] bg-white px-4 pb-6 pt-3 shadow-[0_-6px_18px_rgba(0,0,0,0.08)] lg:hidden">
                    <div className="flex w-full max-w-full items-center justify-between gap-4 overflow-hidden">
                        <div className="flex flex-col">
                            <span className="text-xs text-[#666666]">
                                {t("checkout.orderSummary.total", "Total:")}
                            </span>
                            <span className="text-[18px] font-[600] text-[#1A1A1A]">
                                {grandTotalLabel}
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={handleCheckout}
                            disabled={placingOrder}
                            className={`max-w-[158px] inline-flex flex-1 items-center justify-center rounded-full bg-[#D71E28] px-4 py-3 text-[15px] font-[600] text-white transition hover:bg-[#a8071a] ${placingOrder ? "cursor-not-allowed bg-[#E6E6E6] text-[#9E9E9E]" : ""
                                }`}
                        >
                            {placingOrder
                                ? t("checkout.actions.processing", "Processing...")
                                : t("checkout.actions.checkout", {
                                    fallback: "Checkout ({{count}})",
                                    values: { count: totalQuantity },
                                })}
                        </button>
                    </div>
                </div>
            </StorefrontLayout>

            <MobileCouponOverlay show={showMobileCoupons} onClose={closeMobileCoupons} t={t} />
            <CheckoutQRModal
                t={t}
                show={Boolean(qrPayment)}
                onClose={clearQrPayment}
                qrPayment={qrPayment}
                subtotalLabel={subtotalLabel}
                grandTotalLabel={grandTotalLabel}
                qrAmountLabel={qrAmountLabel}
                appNameLabel={appNameLabel}
                shippingLabel={shippingLabelText}
                shippingCostLabel={shippingCostDisplay}
            />
        </>
    );
}
