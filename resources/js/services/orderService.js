import axios from "axios";

const extractData = (response) => response?.data;

export const orderService = {
    async complete(payload = {}, config = {}) {
        const response = await axios.post("/api/orders", payload, config);

        return extractData(response);
    },

    async find(orderNumber, config = {}) {
        if (!orderNumber) {
            throw new Error("Order number is required.");
        }

        const response = await axios.get(`/api/orders/${orderNumber}`, config);

        return extractData(response);
    },
    async cancel(orderId, config = {}) {
        if (!orderId) {
            throw new Error("Order Id is required.");
        }

        const response = await axios.post(`/api/orders/cancel-order/${orderId}`, config);
        response;
        return extractData();
    },
};

export default orderService;
