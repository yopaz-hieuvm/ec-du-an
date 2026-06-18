import { Icon } from "@/Components/Icon";
import chevronDown from "@/assets/icons/chevron-down.svg";
import { Link } from "@inertiajs/react";

export default function CategoryListMobile({
    categories,
    expandedCategoryId,
    onToggleExpand,
    onClose,
}) {
    return (
        <div className="p-[6px] bg-white rounded-b-[6px]">
            <nav className="space-y-1">
                {categories.map((category) => {
                    const hasGroups =
                        Array.isArray(category.children) && category.children.length > 0;

                    const isExpanded = expandedCategoryId === category.id;

                    return (
                        <div
                            key={category.id}
                            className="rounded-xl border border-transparent hover:border-gray-100"
                        >
                            <button
                                type="button"
                                onClick={() => onToggleExpand(category.id)}
                                className="flex w-full items-center justify-between rounded-lg py-4 px-2 hover:bg-gray-50"
                            >
                                <div className="flex items-center gap-2">
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl">
                                        <Icon name={category.icon} className="h-5 w-5" />
                                    </span>

                                    <span className="text-sm font-normal text-[#4D4D4D]">
                                        {category.label}
                                    </span>
                                </div>

                                {hasGroups && (
                                    <img
                                        src={chevronDown}
                                        alt="chevron"
                                        className={`h-4 w-4 transition-transform ${
                                            isExpanded ? "rotate-180" : ""
                                        }`}
                                    />
                                )}
                            </button>

                            {hasGroups && isExpanded && (
                                <div className="mt-1 space-y-4">
                                    {category.children.map((group) => (
                                        <div key={group.id}>
                                            <div className="mb-1 text-sm font-medium pl-8 py-4 uppercase text-[#1A1A1A]">
                                                {group.label}
                                            </div>

                                            <div className="space-y-1">
                                                {group.children?.map((item) => (
                                                    <Link
                                                        key={item.id}
                                                        href={item.url ?? "/products"}
                                                        onClick={onClose}
                                                        className="flex items-center gap-[10px] rounded-md pl-[52px] py-4 text-sm text-[#4D4D4D] hover:bg-red-50 hover:text-red-600"
                                                    >
                                                        <Icon name="smartphone" />
                                                        {item.label}
                                                    </Link>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    );
                })}
            </nav>
        </div>
    );
}
