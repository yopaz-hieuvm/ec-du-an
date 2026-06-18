import axios from "axios";

const extractData = (response) => response?.data;

export const shippingService = {
    async find(checkoutNumber, config = {}) {
        if (!checkoutNumber) {
            throw new Error("Checkout number is required.");
        }

        const response = await axios.get(`/api/shippings/${checkoutNumber}`, config);

        return extractData(response);
    },
    async getService(payload, config = {}) {
        if (!payload) {
            throw new Error("Id shipping is required.");
        }

        const response = await axios.post(`/api/shippings/service`, payload, config);

        return extractData(response);
    },
};

export default shippingService;
