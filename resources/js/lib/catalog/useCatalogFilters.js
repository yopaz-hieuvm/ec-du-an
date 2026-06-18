import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import buildCatalogUrl from "./buildCatalogUrl";
import { derivePriceFilterState } from "@/Pages/Products/Catalog/Filters/PriceFilter";
import { deriveInitialRatingSelection } from "@/Pages/Products/Catalog/Filters/RatingFilter";
import { fallbackSortOptions } from "@/Pages/Products/Catalog/constants";

const DEBOUNCE_DELAY = 300;

const findGroupById = (filters = {}, id) => {
    return (filters?.groups ?? []).find((group) => group?.id === id) ?? null;
};

const useCatalogFilters = ({ filters, category, onNavigate }) => {
    const priceGroup = useMemo(() => findGroupById(filters, "price"), [filters]);
    const ratingGroup = useMemo(() => findGroupById(filters, "rating"), [filters]);

    const { defaultRange, initialSelection } = useMemo(
        () => derivePriceFilterState(priceGroup),
        [priceGroup]
    );

    const [pendingPriceRange, setPendingPriceRange] = useState(initialSelection);

    useEffect(() => {
        setPendingPriceRange(initialSelection);
    }, [initialSelection]);

    const initialRatings = useMemo(
        () => deriveInitialRatingSelection(ratingGroup?.options ?? []),
        [ratingGroup?.options]
    );
    const [pendingRatings, setPendingRatings] = useState(initialRatings);

    useEffect(() => {
        setPendingRatings(initialRatings);
    }, [initialRatings]);

    const [clearFiltersSignal, setClearFiltersSignal] = useState(0);

    const sortOptions =
        filters?.sortOptions?.length > 0 ? filters?.sortOptions : fallbackSortOptions;
    const derivedSortValue = useMemo(() => {
        const active = sortOptions.find((option) => option.active);
        return active?.value ?? sortOptions[0]?.value ?? "latest";
    }, [sortOptions]);

    const [activeSortValue, setActiveSortValue] = useState(derivedSortValue);
    useEffect(() => {
        setActiveSortValue(derivedSortValue);
    }, [derivedSortValue]);

    const autoApplyTimeoutRef = useRef(null);
    const pendingRatingsRef = useRef(pendingRatings);
    useEffect(() => {
        pendingRatingsRef.current = pendingRatings;
    }, [pendingRatings]);

    const navigateWithFilters = useCallback(
        ({
            priceRange = pendingPriceRange,
            ratings = pendingRatingsRef.current,
            sort = activeSortValue,
            preserveState = true,
            preserveScroll = true,
        } = {}) => {
            const { href, data } = buildCatalogUrl({
                categorySlug: category?.slug,
                categoryId: category?.id,
                priceRange,
                ratings,
                sort,
            });

            if (!href) {
                return;
            }

            onNavigate({
                href,
                data,
                preserveState,
                preserveScroll,
            });
        },
        [activeSortValue, category?.id, category?.slug, onNavigate, pendingPriceRange]
    );

    const scheduleApply = useCallback(
        (task) => {
            if (autoApplyTimeoutRef.current) {
                clearTimeout(autoApplyTimeoutRef.current);
            }

            autoApplyTimeoutRef.current = setTimeout(() => {
                navigateWithFilters(task);
            }, DEBOUNCE_DELAY);
        },
        [navigateWithFilters]
    );

    const handlePriceChange = useCallback(
        (nextRange = []) => {
            setPendingPriceRange(nextRange);

            const minValue = Number(nextRange?.[0]);
            const maxValue = Number(nextRange?.[1]);
            const hasSelection = Number.isFinite(minValue) || Number.isFinite(maxValue);

            if (!hasSelection) {
                return;
            }

            scheduleApply({ priceRange: nextRange });
        },
        [scheduleApply]
    );

    const handleRatingChange = useCallback(
        (nextRatings = []) => {
            setPendingRatings(nextRatings);
            pendingRatingsRef.current = nextRatings;
            scheduleApply({ ratings: nextRatings });
        },
        [scheduleApply]
    );

    const applyFilters = useCallback(
        (options = {}) => {
            if (autoApplyTimeoutRef.current) {
                clearTimeout(autoApplyTimeoutRef.current);
            }

            navigateWithFilters(options);
        },
        [navigateWithFilters]
    );

    const handleClearFilters = useCallback(() => {
        if (autoApplyTimeoutRef.current) {
            clearTimeout(autoApplyTimeoutRef.current);
        }

        setClearFiltersSignal((signal) => signal + 1);
        setPendingRatings([]);
        pendingRatingsRef.current = [];
        setPendingPriceRange(defaultRange);
        setActiveSortValue(derivedSortValue);

        navigateWithFilters({
            priceRange: defaultRange,
            ratings: [],
            sort: derivedSortValue,
            preserveState: false,
            preserveScroll: false,
        });
    }, [defaultRange, derivedSortValue, navigateWithFilters]);

    const handleSortChange = useCallback(
        (value) => {
            if (autoApplyTimeoutRef.current) {
                clearTimeout(autoApplyTimeoutRef.current);
            }

            setActiveSortValue(value);
            navigateWithFilters({ sort: value });
        },
        [navigateWithFilters]
    );

    useEffect(() => {
        return () => {
            if (autoApplyTimeoutRef.current) {
                clearTimeout(autoApplyTimeoutRef.current);
            }
        };
    }, []);

    return {
        pendingPriceRange,
        pendingRatings,
        defaultPriceRange: defaultRange,
        activeSortValue,
        sortOptions,
        clearFiltersSignal,
        applyFilters,
        handleRatingChange,
        handlePriceChange,
        handleClearFilters,
        handleSortChange,
    };
};

export default useCatalogFilters;
