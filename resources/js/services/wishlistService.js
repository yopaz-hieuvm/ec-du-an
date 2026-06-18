import axios from "axios";

const extractData = (response) => response?.data;

export const wishlistService = {
    async getWishlist(config = {}) {
        const response = await axios.get("/api/wishlist", config);
        return extractData(response);
    },

    async addVariant(variantId, config = {}) {
        const response = await axios.post(`/api/wishlist/add/${variantId}`, {}, config);
        return extractData(response);
    },

    async addProduct(productId, config = {}) {
        const response = await axios.post(`/api/wishlist/add-product/${productId}`, {}, config);
        return extractData(response);
    },

    async removeItem(itemId, config = {}) {
        const response = await axios.delete(`/api/wishlist/item/${itemId}`, config);
        return extractData(response);
    },
};

export default wishlistService;
