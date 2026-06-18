const sortByDisplayOrder = (items = []) =>
    [...items].sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));

const MAX_CATEGORY_DEPTH = 2;

const normalizeCategories = (categories = [], depth = 0) => {
    if (!Array.isArray(categories) || depth > MAX_CATEGORY_DEPTH) {
        return [];
    }

    return sortByDisplayOrder(categories).map((category) => {
        const id = category.id;
        const label = category.name;
        const url = category.url;
        const children = normalizeCategories(category.children ?? [], depth + 1);

        return {
            id,
            label,
            icon: category.icon ?? "computer",
            featured: category.featured ?? null,
            highlight: Boolean(category.is_featured),
            url,
            hasChildren: children.length > 0,
            children,
        };
    });
};

export const buildCategoryItems = (categoriesProp) => {
    const sharedCategories = Array.isArray(categoriesProp) ? categoriesProp : [];

    return normalizeCategories(sharedCategories);
};
