import { useState } from "react";
import axios from "axios";
import { refreshCsrfToken } from "@/bootstrap";

export function usePlaceOrder({ payload }) {
    const [placing, setPlacing] = useState(false);
    const [error, setError] = useState(null);
    const [qrPayment, setQrPayment] = useState(null);
    const [fieldErrors, setFieldErrors] = useState({});
    const [paymentError, setPaymentError] = useState(null);
    const [shippingError, setShippingError] = useState(null);

    const placeOrder = async () => {
        if (!payload) {
            setError("Payload is required");
            return null;
        }

        setPlacing(true);
        setError(null);
        setQrPayment(null);
        setFieldErrors({});
        setPaymentError(null);
        setShippingError(null);

        try {
            const response = await axios.post("/api/orders", payload);
            const data = response?.data ?? {};
            const nextAction = data?.next_action ?? {};

            if (data?.account_created) {
                await refreshCsrfToken();
            }

            if (nextAction?.type === "qr") {
                setQrPayment({
                    qrData: nextAction.qr_data,
                    expireAt: nextAction.expire_at,
                    currency: nextAction.currency ?? data?.payment?.payment_currency ?? null,
                    amount: nextAction.amount ?? data?.payment?.payment_amount ?? null,
                    amountFormatted:
                        nextAction.amount_formatted ??
                        data?.payment?.payment_amount_formatted ??
                        null,
                    checkoutNumber: data?.checkout_number ?? null,
                });
            }

            return data;
        } catch (err) {
            const data = err?.response?.data ?? {};
            const respErrors = data?.errors;
            let hasFieldErrors = false;

            if (respErrors && typeof respErrors === "object") {
                const normalized = {};

                Object.entries(respErrors).forEach(([key, val]) => {
                    const message = Array.isArray(val) ? val[0] : String(val);
                    const normalizedKey = key.replace(/^customer\./, "");
                    normalized[normalizedKey] = message;
                });

                hasFieldErrors = Object.keys(normalized).length > 0;
                setFieldErrors(normalized);
            }

            if (!hasFieldErrors) {
                setError(data?.message || err.message || "Unable to place order");
            } else {
                setError(null);
            }
            return null;
        } finally {
            setPlacing(false);
        }
    };

    const clearQrPayment = () => setQrPayment(null);

    return {
        placeOrder,
        placing,
        error,
        fieldErrors,
        paymentError,
        shippingError,
        qrPayment,
        clearQrPayment,
    };
}

export default usePlaceOrder;
