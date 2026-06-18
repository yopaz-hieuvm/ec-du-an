const parseStockCount = (item) => {
    const rawStock = item?.stock ?? item?.only ?? item?.quantity_available;
    const parsed = rawStock === null || rawStock === undefined ? Number.NaN : Number(rawStock);

    return Number.isFinite(parsed) ? parsed : null;
};

export const resolveStockCount = (item) => parseStockCount(item);

export const isItemOutOfStock = (item) => {
    const stockCount = parseStockCount(item);
    const isDepleted = stockCount !== null && stockCount <= 0;

    return Boolean(item?.is_out_of_stock) || isDepleted;
};

export const isItemSelectable = (item) => !isItemOutOfStock(item);
