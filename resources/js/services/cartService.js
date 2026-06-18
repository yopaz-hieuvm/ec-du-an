import axios from "axios";

const extractData = (response) => response?.data;

export const cartService = {
    async getCart(config = {}) {
        const response = await axios.get("/api/cart", config);
        return extractData(response);
    },

    async addToCart(variantId, payload = {}, config = {}) {
        const response = await axios.post(`/api/cart/add/${variantId}`, payload, config);
        return extractData(response);
    },

    async addProduct(productId, payload = {}, config = {}) {
        const response = await axios.post(`/api/cart/add-product/${productId}`, payload, config);
        return extractData(response);
    },

    async updateItem(itemId, payload, config = {}) {
        const response = await axios.patch(`/api/cart/item/${itemId}`, payload, config);
        return extractData(response);
    },

    async removeItem(itemId, config = {}) {
        const response = await axios.delete(`/api/cart/item/${itemId}`, config);
        return extractData(response);
    },

    async removeItems(itemIds, config = {}) {
        const response = await axios.delete("/api/cart/items", {
            ...config,
            data: {
                ...(config.data ?? {}),
                ids: itemIds,
            },
        });

        return extractData(response);
    },
};

export default cartService;
