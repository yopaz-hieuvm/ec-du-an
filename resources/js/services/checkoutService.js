import axios from "axios";

const extractData = (response) => response?.data;

export const checkoutService = {
    async find(checkoutNumber, config = {}) {
        if (!checkoutNumber) {
            throw new Error("Checkout number is required.");
        }

        const response = await axios.get(`/api/checkouts/${checkoutNumber}`, config);

        return extractData(response);
    },
};

export default checkoutService;
