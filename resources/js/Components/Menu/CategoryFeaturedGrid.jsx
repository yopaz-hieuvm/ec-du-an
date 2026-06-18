import { Link } from "@inertiajs/react";
import { Icon } from "../Icon";

export default function CategoryFeaturedGrid({ data }) {
    if (!Array.isArray(data) || !data.length) return null;

    return (
        <div className="grid grid-cols-4 gap-10 p-4 w-[980px]">
            {data.map((col) => (
                <div key={col.id} className="flex flex-col gap-4">
                    <h3 className="text-sm font-medium pt-3 tracking-wider text-[#1A1A1A] uppercase">
                        {col.label}
                    </h3>

                    <ul className="flex flex-col">
                        {(col.children ?? []).map((item) => (
                            <li key={item.id}>
                                <Link
                                    href={item.url ?? "#"}
                                    className="flex items-center gap-2 py-3 text-sm font-normal text-[#4D4D4D] hover:text-red-600 transition"
                                >
                                    <Icon name="smartphone" className={"h-4 w-4"} />

                                    <span className="truncate">{item.label}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    );
}
