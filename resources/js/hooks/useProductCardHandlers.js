import { router } from "@inertiajs/react";
import { useCallback, useMemo } from "react";

export default function useProductCardHandlers(product) {
    const detailHref = useMemo(() => {
        if (!product?.url) {
            return null;
        }

        return product.url;
    }, [product?.url]);

    const handleNavigate = useCallback(() => {
        if (!detailHref) {
            return;
        }

        router.visit(detailHref);
    }, [detailHref]);

    const handleKeyDown = useCallback(
        (event) => {
            if (!detailHref) {
                return;
            }

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                handleNavigate();
            }
        },
        [detailHref, handleNavigate]
    );

    return {
        detailHref,
        handleNavigate,
        handleKeyDown,
    };
}
