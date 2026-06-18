import { useMemo } from "react";

export function usePlaceOrderPayload({ basePayload, priceChecksum }) {
    const payload = useMemo(() => {
        if (!basePayload) {
            return null;
        }

        return {
            ...basePayload,
            price_checksum: priceChecksum ?? "",
        };
    }, [basePayload, priceChecksum]);

    return { payload, isValid: Boolean(payload) };
}

export default usePlaceOrderPayload;
