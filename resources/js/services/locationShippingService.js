import axios from "axios";

export const locationShippingService = {
    async getProvinces(countryCode = "KH", locale = "en", config = {}) {
        const response = await axios.get(`/api/shippings/location/provinces/${countryCode}`, {
            headers: {
                locale: locale,
            },
            ...config,
        });

        return response?.data ?? [];
    },

    async getLocationLevels(countryCode = "KH", locale = "en", level, locationCode, config = {}) {
        if (!countryCode) {
            return [];
        }

        const response = await axios.get(
            `/api/shippings/location/levels/${countryCode}/${level}/${locationCode}`,
            {
                headers: {
                    locale: locale,
                },
                ...config,
            }
        );

        return response?.data ?? [];
    },
    async getPostOffice(codeLocation, locale = "en", config = {}) {
        const response = await axios.get(
            `/api/shippings/location/post-office?codeLocation=${codeLocation}`,
            {
                headers: {
                    locale: locale,
                },
                ...config,
            }
        );

        return response?.data ?? [];
    },
};

export default locationShippingService;
