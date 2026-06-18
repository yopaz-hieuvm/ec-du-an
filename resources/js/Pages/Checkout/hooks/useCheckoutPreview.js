import { useEffect, useState } from "react";
import axios from "axios";

export function useCheckoutPreview({ payload }) {
    const [previewTotals, setPreviewTotals] = useState(null);
    const [summaryDisplay, setSummaryDisplay] = useState(null);
    const [shippingMeta, setShippingMeta] = useState(null);
    const [priceChecksum, setPriceChecksum] = useState("");
    const [loading, setLoading] = useState(false);
    const [errors, setErrors] = useState([]);

    useEffect(() => {
        let cancelled = false;

        const fetchPreview = async () => {
            if (!payload || !payload.items?.length) {
                setPreviewTotals(null);
                setSummaryDisplay(null);
                setShippingMeta(null);
                setPriceChecksum("");
                setErrors([]);
                return;
            }

            setLoading(true);
            setErrors([]);

            try {
                const response = await axios.post("/api/orders/preview", payload);
                if (cancelled) return;

                setPreviewTotals(response.data?.summary ?? null);
                setSummaryDisplay(response.data?.summary_display ?? null);
                setShippingMeta(response.data?.shipping ?? null);
                setPriceChecksum(response.data?.price_checksum ?? "");
            } catch (err) {
                if (cancelled) return;
                const respErrors = err?.response?.data?.errors;
                if (respErrors && typeof respErrors === "object") {
                    setErrors(
                        Object.values(respErrors).flatMap((val) =>
                            Array.isArray(val) ? val : [String(val)]
                        )
                    );
                } else {
                    setErrors([err?.response?.data?.message || err.message || "Preview failed"]);
                }
                setPreviewTotals(null);
                setSummaryDisplay(null);
                setShippingMeta(null);
                setPriceChecksum("");
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        fetchPreview();

        return () => {
            cancelled = true;
        };
    }, [payload]);

    return { previewTotals, summaryDisplay, shippingMeta, priceChecksum, loading, errors };
}

export default useCheckoutPreview;
