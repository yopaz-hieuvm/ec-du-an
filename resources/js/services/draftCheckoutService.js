import axios from "axios";

const extractData = (response) => response?.data;

export const draftCheckoutService = {
    async createFromCart(config = {}) {
        const response = await axios.post("/api/draft-checkouts/from-cart", {}, config);
        return extractData(response);
    },
    async createBuyNow(payload = {}, config = {}) {
        const response = await axios.post("/api/draft-checkouts/buy-now", payload, config);
        return extractData(response);
    },
    async show(token, config = {}) {
        const response = await axios.get(`/api/draft-checkouts/${token}`, config);
        return extractData(response);
    },
    async cancel(token, config = {}) {
        const response = await axios.delete(`/api/draft-checkouts/${token}`, config);
        return extractData(response);
    },
};

export default draftCheckoutService;
