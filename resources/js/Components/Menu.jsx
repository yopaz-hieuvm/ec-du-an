import { Link, usePage } from "@inertiajs/react";
import { useMemo, useRef, useState } from "react";
import chevronDown from "@/assets/icons/chevron-down.svg";
import phoneCall from "@/assets/icons/phone-call.svg";
import { buildCategoryItems } from "@/utils/categoryMenu";
import { useI18n } from "@/Contexts/I18nContext";
import CategoryDropdown from "./Menu/CategoryDropdown";
import CategoryMenuButton from "./Menu/CategoryMenuButton";

export default function Menu() {
    const { url, props } = usePage();
    const { t } = useI18n();
    const allCategoriesLabel = t("navigation.allCategories", {
        fallback: "All Categories",
    });
    const homeLabel = t("navigation.home", { fallback: "Home" });
    const storesLabel = t("navigation.stores", { fallback: "Stores" });
    const pagesLabel = t("navigation.pages", { fallback: "Pages" });
    const blogLabel = t("navigation.blog", { fallback: "Blog" });
    const contactLabel = t("navigation.contact", { fallback: "Contact Us" });
    const categoriesProp = props?.categories;
    const categoryItems = useMemo(() => buildCategoryItems(categoriesProp), [categoriesProp]);
    const homeHref = "/";
    const sellerHref = "/seller";
    const contactHref = "/contact-us";
    const newsHref = "/news";
    const navItems = [
        { label: homeLabel, href: homeHref },
        { label: storesLabel, href: sellerHref },
        { label: pagesLabel, href: "#", hasDropdown: true },
        { label: blogLabel, href: newsHref },
        { label: contactLabel, href: contactHref },
    ];
    const defaultCategoryId = categoryItems[0]?.id ?? null;
    const [isCategoryMenuOpen, setIsCategoryMenuOpen] = useState(false);
    const [activeCategoryId, setActiveCategoryId] = useState(defaultCategoryId);
    const activeCategory =
        categoryItems.find((item) => item.id === activeCategoryId) ?? categoryItems[0] ?? null;
    const hasCategories = categoryItems.length > 0;
    const activeFeatured = activeCategory?.children ?? null;
    const [featuredTop, setFeaturedTop] = useState(null);
    const leftColRef = useRef(null);

    const handleResetActiveCategory = () => {
        setActiveCategoryId(null);
        setFeaturedTop(null);
    };

    const handleActivateCategory = (category, element) => {
        setActiveCategoryId(category.id);

        if (!category.children?.length || !leftColRef.current || !element) {
            setFeaturedTop(null);
            return;
        }

        const parentTop = leftColRef.current.getBoundingClientRect().top;
        const itemTop = element.getBoundingClientRect().top;
        setFeaturedTop(itemTop - parentTop);
    };

    const isNavItemActive = (href) => {
        if (!href || href === "#") {
            return false;
        }

        if (href === homeHref) {
            return url === "/";
        }

        const normalizedHref = href !== "/" && href.endsWith("/") ? href.slice(0, -1) : href;

        return url.startsWith(normalizedHref);
    };

    return (
        <div className="hidden z-40 border-b border-gray-100 bg-gray-50 lg:block">
            <div className="mx-auto z-40 flex max-w-[1320px] px-6 items-center py-1">
                <div
                    className="relative"
                    onMouseEnter={() => {
                        if (hasCategories) {
                            setIsCategoryMenuOpen(true);
                        }
                    }}
                    onMouseLeave={() => {
                        setIsCategoryMenuOpen(false);
                        handleResetActiveCategory();
                    }}
                >
                    <CategoryMenuButton
                        label={allCategoriesLabel}
                        isOpen={isCategoryMenuOpen}
                        onClick={() => {
                            if (hasCategories) {
                                setIsCategoryMenuOpen((prev) => !prev);
                            }
                        }}
                    />

                    <CategoryDropdown
                        categories={categoryItems}
                        activeCategory={activeCategory}
                        activeFeatured={activeFeatured}
                        featuredTop={featuredTop}
                        isOpen={isCategoryMenuOpen && hasCategories}
                        leftColRef={leftColRef}
                        onActivateCategory={handleActivateCategory}
                        onResetActive={handleResetActiveCategory}
                    />
                </div>

                <nav className="flex pl-5 min-w-0 flex-1 flex-wrap items-center gap-2 2xl:ml-[100px] 2xl:gap-[25px]">
                    {navItems.map((item) => (
                        <Link
                            key={item.label}
                            href={item.href}
                            className={`flex items-center gap-1 rounded-full px-4 py-2 text-[14px] font-[500] transition ${
                                isNavItemActive(item.href)
                                    ? "bg-white text-red-600 shadow"
                                    : "text-gray-400 hover:text-red-600"
                            }`}
                        >
                            {item.label}
                            {item.hasDropdown && (
                                <img src={chevronDown} alt="chevron" className="h-4 w-4" />
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="ms-auto flex items-center gap-3 text-sm text-gray-700">
                    <img src={phoneCall} alt="phoneCall" className="h-7 w-7" />
                    <div className="text-sm">
                        <p className="font-[500] text-dark">+85597 9 097 097</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
