import axios from "axios";

const extractData = (response) => response?.data ?? [];

export const productSearchService = {
    async search(query, config = {}) {
        const response = await axios.get("/api/products/search", {
            params: { q: query },
            ...config,
        });

        return extractData(response);
    },
};

export default productSearchService;
