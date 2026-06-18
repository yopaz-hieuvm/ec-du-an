import CategoryList from "./CategoryList";
import CategoryFeaturedPanel from "./CategoryFeaturedPanel";

export default function CategoryDropdown({
    categories,
    activeCategory,
    activeFeatured,
    featuredTop,
    isOpen,
    leftColRef,
    onResetActive,
    onActivateCategory,
}) {
    if (!isOpen || !categories.length) {
        return null;
    }

    return (
        <div className="absolute left-0 top-full z-30">
            <div
                className="relative flex w-fit"
                onMouseLeave={(event) => {
                    const related = event.relatedTarget;
                    if (related && event.currentTarget.contains(related)) {
                        return;
                    }
                    onResetActive();
                }}
            >
                <div
                    ref={leftColRef}
                    className="w-[276px] border-r border-gray-100 shrink-0 py-3 bg-white rounded-[3px] shadow-[0px_8px_40px_0px_#0000001F]"
                >
                    <CategoryList
                        categories={categories}
                        activeCategory={activeCategory}
                        onActivateCategory={onActivateCategory}
                    />
                </div>

                <div className="w-[6px]" />

                <CategoryFeaturedPanel
                    activeFeatured={activeFeatured}
                    featuredTop={featuredTop}
                    activeCategory={activeCategory}
                    onResetActive={onResetActive}
                    leftColRef={leftColRef}
                />
            </div>
        </div>
    );
}
