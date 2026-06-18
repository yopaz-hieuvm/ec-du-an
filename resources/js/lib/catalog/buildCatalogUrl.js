const DEFAULT_FILTER_KEYS = ["min_price", "max_price", "rating", "brand", "category", "sort", "q"];

export function buildCatalogUrl(filters = {}, allowedKeys) {
    const params = new URLSearchParams();
    const keys =
        Array.isArray(allowedKeys) && allowedKeys.length ? allowedKeys : DEFAULT_FILTER_KEYS;

    keys.forEach((key) => {
        const value = filters[key];
        if (value === null || value === undefined || value === "") {
            return;
        }

        if (key === "brand" && Array.isArray(value)) {
            if (value.length > 0) {
                params.set("brand", value.join(","));
            }

            return;
        }

        params.set(key, value);
    });

    const query = params.toString();
    const basePath = window.location.pathname || "/products";
    return query ? `${basePath}?${query}` : basePath;
}
