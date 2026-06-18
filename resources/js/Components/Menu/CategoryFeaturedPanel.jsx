import CategoryFeaturedGrid from "./CategoryFeaturedGrid";

export default function CategoryFeaturedPanel({ activeCategory, activeFeatured, featuredTop }) {
    if (!activeCategory || featuredTop === null) return null;

    return (
        <div
            className="absolute top-0 left-[282px] bg-white rounded-[3px] shadow-[0px_8px_40px_0px_#0000001F]"
            style={{ top: featuredTop }}
        >
            <CategoryFeaturedGrid data={activeFeatured} />
        </div>
    );
}
