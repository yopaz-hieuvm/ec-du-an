import { FAKE_CATEGORY_CHILDREN } from "@/mocks/fakeCategoryChildren";

export function withFakeCategoryChildren(categories) {
    return categories.map((category) => {
        if (
            category.highlight === true &&
            (!Array.isArray(category.children) || category.children.length === 0)
        ) {
            const fakeChildren = FAKE_CATEGORY_CHILDREN[category.id];

            if (fakeChildren) {
                return {
                    ...category,
                    hasChildren: true,
                    children: fakeChildren,
                };
            }
        }

        return category;
    });
}
