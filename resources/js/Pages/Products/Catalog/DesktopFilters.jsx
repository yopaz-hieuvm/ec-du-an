import FiltersContent from "./FiltersContent";

const DesktopFilters = ({ filters, showBanner = true, pageType = "category" }) => {
    return (
        <aside className="hidden w-[360px] flex-shrink-0 flex-col lg:flex">
            <div className="flex flex-col">
                <FiltersContent filters={filters} showBanner={showBanner} pageType={pageType} />
            </div>
        </aside>
    );
};

export default DesktopFilters;
