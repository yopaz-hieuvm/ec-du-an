import axios from "axios";

export const locationService = {
    async getProvinces(countryCode = "KH", config = {}) {
        const response = await axios.get("/api/locations/provinces", {
            params: { country_code: countryCode },
            ...config,
        });

        return response?.data?.data ?? [];
    },

    async getDistricts(provinceCode, config = {}) {
        if (!provinceCode) {
            return [];
        }

        const response = await axios.get(
            `/api/locations/provinces/${provinceCode}/districts`,
            config
        );

        return response?.data?.data ?? [];
    },

    async getCommunes(districtCode, config = {}) {
        if (!districtCode) {
            return [];
        }

        const response = await axios.get(
            `/api/locations/districts/${districtCode}/communes`,
            config
        );

        return response?.data?.data ?? response?.data ?? [];
    },
};

export default locationService;
