export default function ProductDetailTabs({ tabs = [], activeTab, onChange }) {
    if (!tabs.length) {
        return null;
    }

    return (
        <div>
            <div
                className="mx-4 lg:mx-0 hide-scrollbar flex flex-nowrap items-center justify-start gap-4 overflow-x-auto border-b border-gray-100 lg:flex-wrap lg:justify-center lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-[2px]"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
            >
                <style>{`.hide-scrollbar::-webkit-scrollbar{display:none;}`}</style>
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => onChange(tab.id)}
                            className={`relative flex shrink-0 flex-col items-center gap-1 whitespace-nowrap px-1 pb-[10px] pt-[14px] font-sans text-[15px] font-semibold sm:text-base ${
                                isActive ? "text-primary" : "text-gray-500 hover:text-primary"
                            }`}
                            aria-current={isActive ? "page" : undefined}
                        >
                            <span>{tab.label}</span>
                            <span
                                className={`absolute -bottom-[1px] left-0 right-0 mx-auto h-[3px] w-24 rounded-t-full rounded-b-none bg-primary transition-opacity sm:w-24 ${
                                    isActive ? "opacity-100" : "opacity-0"
                                }`}
                            />
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
