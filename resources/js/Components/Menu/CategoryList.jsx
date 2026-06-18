import { Link } from "@inertiajs/react";
import { Icon } from "../Icon";

export default function CategoryList({ categories = [], activeCategory, onActivateCategory }) {
    if (!categories.length) {
        return null;
    }

    return (
        <>
            {categories.map((category) => {
                const isActive = activeCategory?.id === category.id;
                return (
                    <Link
                        key={category.id}
                        href={category.url ?? "#"}
                        onMouseEnter={(event) => onActivateCategory(category, event.currentTarget)}
                        onFocus={(event) => onActivateCategory(category, event.currentTarget)}
                        className={`flex w-full items-center border-transparent pl-5 pr-[15px] py-4 text-sm font-medium justify-between gap-8 transition-all duration-200 border-l-[3px]
                                                         ${
                                                             isActive
                                                                 ? "border-l-[#CF1322] border-rose-500 bg-rose-50 text-[#820014] shadow-inner"
                                                                 : "text-[#4D4D4D] hover:bg-gray-50 focus-visible:bg-gray-50"
                                                         }`}
                    >
                        <div className="flex gap-[10px]">
                            <Icon name={category.icon} className="h-4 w-4" active={isActive} />
                            <span className="truncate">{category.label}</span>
                        </div>
                        {category.hasChildren && (
                            <Icon name="chevron-right" className={"h-3 w-3"} active={isActive} />
                        )}
                    </Link>
                );
            })}
        </>
    );
}
