export const getBreadcrumbTitle = (breadcrumbs, fallback = "") => {
    if (!Array.isArray(breadcrumbs) || breadcrumbs.length === 0) {
        return fallback;
    }

    const lastBreadcrumb = breadcrumbs[breadcrumbs.length - 1];
    const label = typeof lastBreadcrumb?.label === "string" ? lastBreadcrumb.label.trim() : "";

    return label || fallback;
};
