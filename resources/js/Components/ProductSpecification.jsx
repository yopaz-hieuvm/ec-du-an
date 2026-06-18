const normalizeSpecs = (specs) => {
    if (Array.isArray(specs)) {
        return specs
            .map((item) =>
                item?.label && item?.value ? { label: item.label, value: item.value } : null
            )
            .filter(Boolean);
    }

    if (specs && typeof specs === "object") {
        return Object.entries(specs).map(([label, value]) => ({
            label,
            value,
        }));
    }

    return [];
};

export default function ProductSpecification({ specs }) {
    const specRows = normalizeSpecs(specs);

    return (
        <div className="mx-auto w-full max-w-full overflow-hidden rounded-[12px] border border-gray-100 bg-white shadow-[0_6px_18px_rgba(0,0,0,0.08)] lg:max-w-[920px] lg:rounded-[10px] lg:shadow-none">
            <table className="w-full table-fixed text-[14px] lg:text-sm">
                <tbody>
                    {specRows.map((row, index) => (
                        <tr
                            key={row.label}
                            className={`border-b border-gray-100 last:border-b-0 ${
                                index === 0 ? "first-row" : ""
                            }`}
                        >
                            <th
                                className={`bg-gray-50 px-4 py-3 text-left text-[15px] font-medium text-gray-900 align-top sm:w-64 lg:px-6 lg:py-4 lg:text-[16px] ${
                                    index === 0 ? "rounded-tl-[12px] lg:rounded-tl-[10px]" : ""
                                } ${
                                    index === specRows.length - 1
                                        ? "rounded-bl-[12px] lg:rounded-bl-[10px]"
                                        : ""
                                }`}
                            >
                                {row.label}
                            </th>
                            <td
                                className={`whitespace-pre-line px-4 py-3 text-gray-900 lg:px-6 lg:py-4 ${
                                    index === 0 ? "rounded-tr-[12px] lg:rounded-tr-[10px]" : ""
                                } ${
                                    index === specRows.length - 1
                                        ? "rounded-br-[12px] lg:rounded-br-[10px]"
                                        : ""
                                }`}
                            >
                                {row.value}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
