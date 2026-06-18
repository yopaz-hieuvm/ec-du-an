const DEFAULT_STOCK_STATES = {
    inStock: { labelKey: "cart.inStock", fallback: "In stock", color: "available" },
    lowStock: {
        labelKey: "cart.onlyItems",
        fallback: "Only {{count}} items left",
        color: "limited",
    },
    outOfStock: { labelKey: "cart.outOfStock", fallback: "Out of stock", color: "out" },
};

const normalizeStockInput = (stock) => {
    if (typeof stock === "number" && Number.isFinite(stock)) {
        return stock;
    }

    if (typeof stock === "object" && stock !== null) {
        return stock.label ?? stock.status ?? stock.value ?? stock.text ?? null;
    }

    if (typeof stock === "string") {
        return stock;
    }

    return null;
};

const buildTranslation =
    (t) =>
    (key, fallback, options = undefined) =>
        typeof t === "function" ? t(key, fallback, options) : fallback;

const evaluateNumericStock = (stock, translate) => {
    if (stock <= 0) {
        return {
            label: translate(
                DEFAULT_STOCK_STATES.outOfStock.labelKey,
                DEFAULT_STOCK_STATES.outOfStock.fallback
            ),
            isOutOfStock: true,
            isAvailable: false,
            isLimited: false,
        };
    }

    if (stock <= 5) {
        return {
            label: translate(
                DEFAULT_STOCK_STATES.lowStock.labelKey,
                DEFAULT_STOCK_STATES.lowStock.fallback,
                { count: stock }
            ),
            isOutOfStock: false,
            isAvailable: true,
            isLimited: true,
        };
    }

    return {
        label: translate(
            DEFAULT_STOCK_STATES.inStock.labelKey,
            DEFAULT_STOCK_STATES.inStock.fallback
        ),
        isOutOfStock: false,
        isAvailable: true,
        isLimited: false,
    };
};

const evaluateStringStock = (label) => {
    const normalized = label.toString().toLowerCase();
    const isOutOfStock =
        normalized.includes("out of stock") ||
        normalized.includes("out-of-stock") ||
        normalized.includes("sold out") ||
        normalized === "out";
    const isLimited =
        normalized.includes("only") ||
        normalized.includes("low stock") ||
        normalized.includes("limited") ||
        normalized.includes("few left");

    return {
        label,
        isOutOfStock,
        isAvailable: !isOutOfStock,
        isLimited,
    };
};

/**
 * Derives a user-facing stock status with styling hints.
 *
 * @param {number|string|object|null} stock Raw stock value from the server.
 * @param {(key: string, fallback: string, options?: object) => string} [t] Translation helper.
 * @returns {{ label: string|null, isOutOfStock: boolean|null, isAvailable: boolean|null, isLimited: boolean|null }}
 */
export const resolveStockStatus = (stock, t) => {
    const normalized = normalizeStockInput(stock);
    const translate = buildTranslation(t);

    if (typeof normalized === "number") {
        return evaluateNumericStock(normalized, translate);
    }

    if (typeof normalized === "string" && normalized.trim() !== "") {
        return evaluateStringStock(normalized);
    }

    return {
        label: null,
        isOutOfStock: null,
        isAvailable: null,
        isLimited: null,
    };
};

export const resolveStockLabel = (stock) => {
    const normalized = normalizeStockInput(stock);
    return normalized ?? null;
};
