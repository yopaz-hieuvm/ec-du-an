export const normalizeSearchTerm = (value = "") =>
    value.toString().normalize("NFC").trim().toLowerCase();

export const escapeRegExp = (value = "") => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const highlightText = (text = "", keyword = "") => {
    const normalizedKeyword = normalizeSearchTerm(keyword);
    if (!normalizedKeyword) {
        return text;
    }
    const escapedKeyword = escapeRegExp(keyword);
    const regex = new RegExp(`(${escapedKeyword})`, "gi");
    const parts = text.split(regex);

    return parts.map((part, index) =>
        normalizeSearchTerm(part) === normalizedKeyword ? (
            <mark key={index} className="bg-yellow-300 text-black px-0.5 rounded-sm">
                {part}
            </mark>
        ) : (
            part
        )
    );
};
