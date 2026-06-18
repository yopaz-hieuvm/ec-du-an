import {
    // useCallback, useEffect, useMemo,
    useState,
} from "react";

import BannarProductList from "@/assets/images/Bannar-product-list.png";
import CategoryFilter from "./Filters/CategoryFilter";
import KeywordFilter from "./Filters/KeywordFilter";
import PriceFilter from "./Filters/PriceFilter";
import RatingFilter from "./Filters/RatingFilter";
import BrandFilter from "./Filters/BrandFilter";
// import { useCatalogFiltersContext } from "./context";
import { useI18n } from "@/Contexts/I18nContext";
import useCatalogFilterGroups from "@/Pages/Catalog/hooks/useCatalogFilterGroups";

const FilterSection = ({ title, children, defaultOpen = true, showDivider = true }) => {
    const [isOpen, setIsOpen] = useState(defaultOpen);

    return (
        <section className={showDivider ? "border-b border-gray-100 last:border-b-0" : ""}>
            <button
                type="button"
                onClick={() => setIsOpen((prev) => !prev)}
                className="flex w-full items-center justify-between py-5 text-left"
            >
                <span className="text-[16px] lg:text-[20px] font-medium text-gray-900">
                    {title}
                </span>
                <svg
                    className={`h-5 w-5 text-gray-900 transition ${isOpen ? "rotate-180" : ""}`}
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M6 9l6 6 6-6" />
                </svg>
            </button>
            <div className={`pb-5 ${isOpen ? "space-y-4 pt-1" : "hidden"}`}>{children}</div>
        </section>
    );
};

const FiltersContent = ({
    filters,
    showBanner = true,
    autoApply = true,
    pageType = "category",
}) => {
    const { t } = useI18n();
    const groups = useCatalogFilterGroups(filters);
    return (
        <>
            <KeywordFilter initialValue={filters?.query ?? ""} autoApply={autoApply} />

            <FilterSection title={t("catalog.sections.categories", "All Categories")}>
                <CategoryFilter group={groups.categories} pageType={pageType} />
            </FilterSection>

            <FilterSection title={t("catalog.sections.price", "Price")}>
                <PriceFilter group={groups.price} autoApply={autoApply} />
            </FilterSection>

            <FilterSection title={t("catalog.sections.rating", "Rating")}>
                <RatingFilter group={groups.rating} autoApply={autoApply} />
            </FilterSection>

            <FilterSection title={t("catalog.sections.brand", "Brand")}>
                <BrandFilter group={groups.brand} autoApply={autoApply} />
            </FilterSection>

            {/* <FilterSection title={t("catalog.sections.tags", "Tags")} showDivider={false}>
                <div className="flex flex-wrap gap-2">
                    {normalizedTags.map((tag) => {
                        const isActive = selectedTags.includes(tag.value);
                        return (
                            <button
                                key={tag.value}
                                type="button"
                                onClick={() => toggleTag(tag.value)}
                                aria-pressed={isActive}
                                className={`rounded-[30px] px-4 py-1.5 text-sm font-medium transition ${
                                    isActive
                                        ? "bg-[#DB1A21] text-white"
                                        : "bg-gray-100 text-gray-900 hover:text-white hover:bg-[#DB1A21]"
                                }`}
                            >
                                {tag.label}
                            </button>
                        );
                    })}
                </div>
            </FilterSection> */}

            {showBanner ? (
                <div>
                    <img src={BannarProductList} alt="banner" />
                </div>
            ) : null}
        </>
    );
};

export default FiltersContent;
