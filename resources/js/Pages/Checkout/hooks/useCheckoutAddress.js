import { useCallback, useEffect, useMemo, useState } from "react";
import locationShippingService from "@/services/locationShippingService";
import {
    buildEmptyCustomerInfo,
    hydrateSavedAddressToCustomerInfo,
} from "../helpers/checkoutUtils";

export default function useCheckoutAddress({
    savedAddresses,
    countries,
    initialProvinces,
    provinceErrorMessage,
    newAddressOptionValue,
}) {
    const defaultSavedAddress = useMemo(() => {
        if (!savedAddresses?.length) {
            return null;
        }
        return savedAddresses.find((address) => address.is_default) ?? savedAddresses[0] ?? null;
    }, [savedAddresses]);

    const [addressSelection, setAddressSelection] = useState(() =>
        defaultSavedAddress ? String(defaultSavedAddress.id) : newAddressOptionValue
    );
    const [newAddressDraft, setNewAddressDraft] = useState(() => buildEmptyCustomerInfo(countries));
    const [customerInfoState, setCustomerInfoState] = useState(() => {
        if (defaultSavedAddress) {
            return hydrateSavedAddressToCustomerInfo(defaultSavedAddress, countries, {
                province_code: defaultSavedAddress.province_code,
                province_id: defaultSavedAddress.province_id,
                province: defaultSavedAddress.province,
                district_code: defaultSavedAddress.district_code,
                district_id: defaultSavedAddress.district_id,
                district: defaultSavedAddress.district,
                commune_code: defaultSavedAddress.precinct_code,
                commune_id: defaultSavedAddress.precinct_id,
                commune: defaultSavedAddress.precinct,
            });
        }

        return buildEmptyCustomerInfo(countries);
    });
    const [provinceOptions, setProvinceOptions] = useState(initialProvinces);
    const [loadingProvinces, setLoadingProvinces] = useState(false);
    const [provinceError, setProvinceError] = useState(null);

    const updateCustomerInfo = useCallback(
        (nextInfo) => {
            setCustomerInfoState(nextInfo);
            if (addressSelection === newAddressOptionValue) {
                setNewAddressDraft(nextInfo);
            }
        },
        [addressSelection, newAddressOptionValue]
    );

    const selectedSavedAddress = useMemo(
        () => savedAddresses.find((address) => String(address.id) === addressSelection) ?? null,
        [savedAddresses, addressSelection]
    );

    const handleAddressSelectionChange = useCallback(
        (nextValue) => {
            if (nextValue === newAddressOptionValue) {
                setAddressSelection(newAddressOptionValue);
                setCustomerInfoState(newAddressDraft);
                return;
            }

            const matchedAddress =
                savedAddresses.find((address) => String(address.id) === nextValue) ?? null;

            if (!matchedAddress) {
                setAddressSelection(newAddressOptionValue);
                setCustomerInfoState(newAddressDraft);
                return;
            }

            if (addressSelection === newAddressOptionValue) {
                setNewAddressDraft(customerInfoState);
            }

            setAddressSelection(nextValue);
            setCustomerInfoState(
                hydrateSavedAddressToCustomerInfo(matchedAddress, countries, {
                    province_code: defaultSavedAddress.province_code,
                    province_id: defaultSavedAddress.province_id,
                    province: defaultSavedAddress.province,
                    district_code: defaultSavedAddress.district_code,
                    district_id: defaultSavedAddress.district_id,
                    district: defaultSavedAddress.district,
                    commune_code: defaultSavedAddress.precinct_code,
                    commune_id: defaultSavedAddress.precinct_id,
                    commune: defaultSavedAddress.precinct,
                })
            );
        },
        [
            addressSelection,
            newAddressOptionValue,
            savedAddresses,
            countries,
            newAddressDraft,
            customerInfoState,
        ]
    );

    useEffect(() => {
        if (addressSelection === newAddressOptionValue) {
            return;
        }

        const exists = savedAddresses.some((address) => String(address.id) === addressSelection);

        if (exists) {
            return;
        }

        if (defaultSavedAddress) {
            setAddressSelection(String(defaultSavedAddress.id));
            setCustomerInfoState(
                hydrateSavedAddressToCustomerInfo(defaultSavedAddress, countries, {
                    province_code: defaultSavedAddress.province_code,
                    province_id: defaultSavedAddress.province_id,
                    province: defaultSavedAddress.province,
                    district_code: defaultSavedAddress.district_code,
                    district_id: defaultSavedAddress.district_id,
                    district: defaultSavedAddress.district,
                    commune_code: defaultSavedAddress.precinct_code,
                    commune_id: defaultSavedAddress.precinct_id,
                    commune: defaultSavedAddress.precinct,
                })
            );
            return;
        }

        setAddressSelection(newAddressOptionValue);
        setCustomerInfoState(newAddressDraft);
    }, [
        addressSelection,
        newAddressOptionValue,
        savedAddresses,
        defaultSavedAddress,
        countries,
        newAddressDraft,
    ]);

    useEffect(() => {
        const countryCode = customerInfoState.country_code ?? countries?.[0]?.countryCode ?? "KH";

        if (countryCode === "KH" && initialProvinces.length > 0) {
            setProvinceOptions(initialProvinces);
            setProvinceError(null);
            return;
        }

        if (!countryCode) {
            return;
        }

        let cancelled = false;
        setLoadingProvinces(true);
        setProvinceError(null);

        locationShippingService
            .getProvinces(countryCode)
            .then((data) => {
                if (!cancelled) {
                    setProvinceOptions(data ?? []);
                }
            })
            .catch(() => {
                if (!cancelled) {
                    setProvinceOptions([]);
                    setProvinceError(provinceErrorMessage);
                }
            })
            .finally(() => {
                if (!cancelled) {
                    setLoadingProvinces(false);
                }
            });

        return () => {
            cancelled = true;
        };
    }, [customerInfoState.country_code, initialProvinces, countries, provinceErrorMessage]);

    return {
        customerInfo: customerInfoState,
        setCustomerInfo: updateCustomerInfo,
        addressSelection,
        selectedSavedAddress,
        handleAddressSelectionChange,
        provinceOptions,
        provinceError,
        loadingProvinces,
    };
}
