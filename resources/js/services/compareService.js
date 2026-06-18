import axios from "axios";

const extractData = (response) => response?.data;

export const compareService = {
    async getList(config = {}) {
        const response = await axios.get("/api/compare", config);
        return extractData(response);
    },

    async addVariant(variantId, config = {}) {
        const response = await axios.post(`/api/compare/add/${variantId}`, {}, config);
        return extractData(response);
    },

    async addProduct(productId, config = {}) {
        const response = await axios.post(`/api/compare/add-product/${productId}`, {}, config);
        return extractData(response);
    },

    async removeItem(itemId, config = {}) {
        const response = await axios.delete(`/api/compare/item/${itemId}`, config);
        return extractData(response);
    },
};

export default compareService;
