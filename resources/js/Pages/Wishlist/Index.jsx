import { Head, Link, usePage, router } from "@inertiajs/react";
import { useEffect, useState } from "react";
import { wishlistStore, useWishlistStore } from "@/stores/wishlistStore";
import { useWishlistModal } from "@/Contexts/WishlistModalContext";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import wishlistEmptyImg from "@/images/wishlist/wishlist-empty.png";
import { useI18n } from "@/Contexts/I18nContext";
import arrowLeftRed from "@/images/arrow-left-red.svg";
import ConfirmationDialog from "@/Components/Modals/ConfirmationDialog";

const REMOVE_ALL_KEY = "__all__";

const resolveProductHref = (item) => {
    if (!item) {
        return "#";
    }

    if (item.url) {
        return item.url;
    }

    return item.href ?? "#";
};

export default function WishlistIndex() {
    const { props } = usePage();
    const { items, initialized } = useWishlistStore((state) => ({
        items: state.items,
        initialized: state.initialized,
    }));
    const { removeItem } = useWishlistModal();
    const homeHref = typeof route === "function" ? route("home") : "/";
    const { t } = useI18n();
    const [pendingRemoveKey, setPendingRemoveKey] = useState(null);
    const isRemovingAll = pendingRemoveKey === REMOVE_ALL_KEY;

    const pageWishlist = props?.wishlist;

    useEffect(() => {
        if (pageWishlist) {
            wishlistStore.actions.hydrate(pageWishlist);
            return;
        }

        if (!initialized) {
            wishlistStore.actions.hydrate();
        }
    }, [initialized, pageWishlist]);

    const hasItems = items.length > 0;
    const confirmTitle = isRemovingAll
        ? t(
              "wishlist.confirmRemove.itemsTitle",
              "Are you sure you want to remove all items from your wishlist?"
          )
        : t(
              "wishlist.confirmRemove.title",
              "Are you sure you want to remove this item from your wishlist?"
          );
    const confirmDescription = isRemovingAll
        ? t(
              "wishlist.confirmRemove.itemsDescription",
              "All items will be removed from your wishlist. Continue?"
          )
        : t(
              "wishlist.confirmRemove.description",
              "This item will be removed from your wishlist. Continue?"
          );
    const confirmCancelLabel = t("common.cancel", "Cancel");
    const confirmRemoveLabel = t("wishlist.deleteButton", "Delete");
    const removeAllLabel = t("wishlist.removeAllLabel", "Remove all items");
    const wishlistTitle = t("navigation.wishlist", "Wishlist");
    const removeItemLabel = t("wishlist.removeLabel", "Remove");
    const storeLabel = t("wishlist.table.store", "Store");

    const handleRequestRemove = (key) => setPendingRemoveKey(key);
    const handleRequestRemoveAll = () => {
        if (!hasItems) return;
        setPendingRemoveKey(REMOVE_ALL_KEY);
    };
    const handleCancelRemove = () => setPendingRemoveKey(null);
    const handleConfirmRemove = async () => {
        if (!pendingRemoveKey) return;

        try {
            if (isRemovingAll) {
                await wishlistStore.actions.clear();
            } else {
                await removeItem(pendingRemoveKey);
            }
        } finally {
            setPendingRemoveKey(null);
        }
    };

    return (
        <>
            <Head title={wishlistTitle} />
            <StorefrontLayout
                title={wishlistTitle}
                breadcrumbs={[
                    { label: t("navigation.home", "Home"), href: homeHref },
                    { label: t("navigation.wishlist", "Wishlist") },
                ]}
                showMobileFooterNav
            >
                <div>
                    <section>
                        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-4"></div>
                    </section>

                    <section className="mx-auto w-full max-w-[1320px] px-4 py-2 lg:py-10 sm:px-6 lg:px-8 bg-white">
                        {hasItems ? (
                            <div className="overflow-hidden rounded-[5px] bg-white">
                                <div className="flex h-11 items-center justify-between gap-3 rounded-[5px] bg-[#F2F2F2] px-4 py-0 text-[14px] font-poppins font-medium uppercase tracking-[0.03em] text-[#4D4D4D] md:grid md:h-auto md:grid-cols-[1fr_200px_120px_160px] md:gap-4 md:rounded-none md:border-0 md:p-3 lg:px-6 lg:py-4">
                                    <div className="text-xs lg:text-sm">
                                        {t("wishlist.table.product", "PRODUCT")}
                                    </div>
                                    <div className="hidden md:block">
                                        {t("wishlist.table.price", "PRICE")}
                                    </div>
                                    <div className="hidden md:block">
                                        {t("wishlist.table.status", "STATUS")}
                                    </div>
                                    <div>
                                        <button
                                            type="button"
                                            onClick={handleRequestRemoveAll}
                                            className="flex h-8 w-8 items-center justify-center text-[#808080] transition hover:text-red-600"
                                            aria-label={removeAllLabel}
                                        >
                                            <svg
                                                className="w-5 h-5 md:w-6 md:h-6"
                                                viewBox="0 0 24 24"
                                                fill="currentColor"
                                                xmlns="http://www.w3.org/2000/svg"
                                            >
                                                <path d="M10.5 4.5H13.5C13.5 4.10218 13.342 3.72064 13.0607 3.43934C12.7794 3.15804 12.3978 3 12 3C11.6022 3 11.2206 3.15804 10.9393 3.43934C10.658 3.72064 10.5 4.10218 10.5 4.5ZM9 4.5C9 3.70435 9.31607 2.94129 9.87868 2.37868C10.4413 1.81607 11.2044 1.5 12 1.5C12.7956 1.5 13.5587 1.81607 14.1213 2.37868C14.6839 2.94129 15 3.70435 15 4.5H21C21.1989 4.5 21.3897 4.57902 21.5303 4.71967C21.671 4.86032 21.75 5.05109 21.75 5.25C21.75 5.44891 21.671 5.63968 21.5303 5.78033C21.3897 5.92098 21.1989 6 21 6H20.154L18.3465 19.257C18.2239 20.1554 17.78 20.979 17.0968 21.5752C16.4137 22.1714 15.5377 22.5 14.631 22.5H9.369C8.46228 22.5 7.58626 22.1714 6.90315 21.5752C6.22004 20.979 5.77609 20.1554 5.6535 19.257L3.846 6H3C2.80109 6 2.61032 5.92098 2.46967 5.78033C2.32902 5.63968 2.25 5.44891 2.25 5.25C2.25 5.05109 2.32902 4.86032 2.46967 4.71967C2.61032 4.57902 2.80109 4.5 3 4.5H9ZM10.5 9.75C10.5 9.55109 10.421 9.36032 10.2803 9.21967C10.1397 9.07902 9.94891 9 9.75 9C9.55109 9 9.36032 9.07902 9.21967 9.21967C9.07902 9.36032 9 9.55109 9 9.75V17.25C9 17.4489 9.07902 17.6397 9.21967 17.7803C9.36032 17.921 9.55109 18 9.75 18C9.94891 18 10.1397 17.921 10.2803 17.7803C10.421 17.6397 10.5 17.4489 10.5 17.25V9.75ZM14.25 9C14.4489 9 14.6397 9.07902 14.7803 9.21967C14.921 9.36032 15 9.55109 15 9.75V17.25C15 17.4489 14.921 17.6397 14.7803 17.7803C14.6397 17.921 14.4489 18 14.25 18C14.0511 18 13.8603 17.921 13.7197 17.7803C13.579 17.6397 13.5 17.4489 13.5 17.25V9.75C13.5 9.55109 13.579 9.36032 13.7197 9.21967C13.8603 9.07902 14.0511 9 14.25 9ZM7.14 19.0545C7.21361 19.5934 7.47997 20.0875 7.88977 20.4451C8.29956 20.8028 8.82506 20.9999 9.369 21H14.631C15.1752 21.0003 15.7011 20.8033 16.1112 20.4456C16.5213 20.0879 16.7879 19.5937 16.8615 19.0545L18.6405 6H5.3595L7.14 19.0545Z" />
                                            </svg>
                                        </button>
                                    </div>
                                </div>

                                {/* Table Body */}
                                <div className="divide-y divide-gray-200">
                                    {items.map((item) => {
                                        const href = resolveProductHref(item);

                                        return (
                                            <div
                                                key={item.key}
                                                className="px-4 py-4 md:px-6 md:py-4 transition-colors"
                                            >
                                                {/* ---------- DESKTOP: original table row ---------- */}
                                                <div className="hidden md:grid grid-cols-[1fr_200px_120px_160px] gap-4 items-center">
                                                    {/* Product Info */}
                                                    <div className="flex items-center gap-4">
                                                        <Link href={href} className="shrink-0">
                                                            <img
                                                                src={item.image}
                                                                alt={item.name}
                                                                className="h-[92px] w-[92px] rounded-[6px] object-cover border border-[#F2F2F2]"
                                                            />
                                                        </Link>
                                                        <div className="min-w-0">
                                                            <Link
                                                                href={href}
                                                                className="block font-poppins font-medium text-[16px] tracking-normal text-gray-900 hover:text-primary transition truncate"
                                                            >
                                                                {item.name}
                                                            </Link>
                                                            {item.seller?.name && (
                                                                <p className="mt-1 text-xs text-gray-500">
                                                                    {storeLabel}: {item.seller.name}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Price */}
                                                    <div className="flex items-baseline gap-3">
                                                        <p className="font-poppins font-medium text-[16px] leading-[1.5] tracking-normal text-[#1A1A1A]">
                                                            {item.price_display || "$292.79"}
                                                        </p>

                                                        {item.old_price_display && (
                                                            <p className="font-normal text-[14px] leading-[1.5] tracking-normal text-[#999999] line-through">
                                                                {item.old_price_display}
                                                            </p>
                                                        )}
                                                    </div>

                                                    {/* Status */}
                                                    <div>
                                                        {Number(item.stock) > 0 ? (
                                                            <span className="inline-flex items-center rounded-full font-poppins font-medium text-[16px] leading-[1.5] tracking-normal text-[#389E0D]">
                                                                {t(
                                                                    "wishlist.table.inStock",
                                                                    "In stock"
                                                                )}
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center rounded-full font-poppins font-medium text-[16px] leading-[1.5] tracking-normal text-[#D93025]">
                                                                {t(
                                                                    "wishlist.table.outOfStock",
                                                                    "Out of stock"
                                                                )}
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Delete Button */}
                                                    <div className="flex flex-start">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRequestRemove(item.key)
                                                            }
                                                            className="flex h-8 w-8 items-center justify-center text-[#808080] hover:text-red-600 transition"
                                                            aria-label={removeItemLabel}
                                                        >
                                                            {/* trash icon */}
                                                            <svg
                                                                width="24"
                                                                height="24"
                                                                viewBox="0 0 24 24"
                                                                fill="none"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            >
                                                                <path
                                                                    d="M10.5 4.5H13.5C13.5 4.10218 13.342 3.72064 13.0607 3.43934C12.7794 3.15804 12.3978 3 12 3C11.6022 3 11.2206 3.15804 10.9393 3.43934C10.658 3.72064 10.5 4.10218 10.5 4.5ZM9 4.5C9 3.70435 9.31607 2.94129 9.87868 2.37868C10.4413 1.81607 11.2044 1.5 12 1.5C12.7956 1.5 13.5587 1.81607 14.1213 2.37868C14.6839 2.94129 15 3.70435 15 4.5H21C21.1989 4.5 21.3897 4.57902 21.5303 4.71967C21.671 4.86032 21.75 5.05109 21.75 5.25C21.75 5.44891 21.671 5.63968 21.5303 5.78033C21.3897 5.92098 21.1989 6 21 6H20.154L18.3465 19.257C18.2239 20.1554 17.78 20.979 17.0968 21.5752C16.4137 22.1714 15.5377 22.5 14.631 22.5H9.369C8.46228 22.5 7.58626 22.1714 6.90315 21.5752C6.22004 20.979 5.77609 20.1554 5.6535 19.257L3.846 6H3C2.80109 6 2.61032 5.92098 2.46967 5.78033C2.32902 5.63968 2.25 5.44891 2.25 5.25C2.25 5.05109 2.32902 4.86032 2.46967 4.71967C2.61032 4.57902 2.80109 4.5 3 4.5H9ZM10.5 9.75C10.5 9.55109 10.421 9.36032 10.2803 9.21967C10.1397 9.07902 9.94891 9 9.75 9C9.55109 9 9.36032 9.07902 9.21967 9.21967C9.07902 9.36032 9 9.55109 9 9.75V17.25C9 17.4489 9.07902 17.6397 9.21967 17.7803C9.36032 17.921 9.55109 18 9.75 18C9.94891 18 10.1397 17.921 10.2803 17.7803C10.421 17.6397 10.5 17.4489 10.5 17.25V9.75ZM14.25 9C14.4489 9 14.6397 9.07902 14.7803 9.21967C14.921 9.36032 15 9.55109 15 9.75V17.25C15 17.4489 14.921 17.6397 14.7803 17.7803C14.6397 17.921 14.4489 18 14.25 18C14.0511 18 13.8603 17.921 13.7197 17.7803C13.579 17.6397 13.5 17.4489 13.5 17.25V9.75C13.5 9.55109 13.579 9.36032 13.7197 9.21967C13.8603 9.07902 14.0511 9 14.25 9ZM7.14 19.0545C7.21361 19.5934 7.47997 20.0875 7.88977 20.4451C8.29956 20.8028 8.82506 20.9999 9.369 21H14.631C15.1752 21.0003 15.7011 20.8033 16.1112 20.4456C16.5213 20.0879 16.7879 19.5937 16.8615 19.0545L18.6405 6H5.3595L7.14 19.0545Z"
                                                                    fill="currentColor"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* ---------- MOBILE: stacked card (visible on small screens) ---------- */}
                                                <div className="block md:hidden mt-2">
                                                    {/* Row 1: image | details | trash */}
                                                    <div className="flex items-start gap-3 justify-between">
                                                        <div className="flex items-start gap-3 flex-1 min-w-0">
                                                            <Link href={href} className="shrink-0">
                                                                <img
                                                                    src={item.image}
                                                                    alt={item.name}
                                                                    className="h-[83px] w-[83px] rounded-[6px] object-cover border border-[#F2F2F2]"
                                                                />
                                                            </Link>

                                                            <div className="min-w-0">
                                                                <Link
                                                                    href={href}
                                                                    className="block font-poppins font-medium text-[15px] text-gray-900 hover:text-primary truncate"
                                                                >
                                                                    {item.name}
                                                                </Link>

                                                                {item.seller?.name && (
                                                                    <p className="mt-1 text-xs text-gray-500 truncate">
                                                                        {storeLabel}:{" "}
                                                                        {item.seller.name}
                                                                    </p>
                                                                )}

                                                                <div className="mt-2 flex items-center gap-2">
                                                                    <p className="font-poppins font-medium text-[15px] leading-[1]">
                                                                        {item.price_display ||
                                                                            "$292.79"}
                                                                    </p>
                                                                    {item.old_price_display && (
                                                                        <p className="font-normal text-[13px] leading-[1] text-[#999999] line-through">
                                                                            {item.old_price_display}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Trash button (aligned right) */}
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleRequestRemove(item.key)
                                                            }
                                                            className="flex h-8 w-8 shrink-0 items-center justify-center text-[#808080] hover:text-red-600"
                                                            aria-label={removeItemLabel}
                                                        >
                                                            <svg
                                                                width="20"
                                                                height="20"
                                                                viewBox="0 0 20 20"
                                                                fill="currentColor"
                                                                xmlns="http://www.w3.org/2000/svg"
                                                            >
                                                                <path
                                                                    d="M8.75 3.75H11.25C11.25 3.41848 11.1183 3.10054 10.8839 2.86612C10.6495 2.6317 10.3315 2.5 10 2.5C9.66848 2.5 9.35054 2.6317 9.11612 2.86612C8.8817 3.10054 8.75 3.41848 8.75 3.75ZM7.5 3.75C7.5 3.08696 7.76339 2.45107 8.23223 1.98223C8.70107 1.51339 9.33696 1.25 10 1.25C10.663 1.25 11.2989 1.51339 11.7678 1.98223C12.2366 2.45107 12.5 3.08696 12.5 3.75H17.5C17.6658 3.75 17.8247 3.81585 17.9419 3.93306C18.0592 4.05027 18.125 4.20924 18.125 4.375C18.125 4.54076 18.0592 4.69973 17.9419 4.81694C17.8247 4.93415 17.6658 5 17.5 5H16.795L15.2887 16.0475C15.1866 16.7962 14.8166 17.4825 14.2474 17.9793C13.6781 18.4762 12.9481 18.75 12.1925 18.75H7.8075C7.0519 18.75 6.32189 18.4762 5.75263 17.9793C5.18336 17.4825 4.81341 16.7962 4.71125 16.0475L3.205 5H2.5C2.33424 5 2.17527 4.93415 2.05806 4.81694C1.94085 4.69973 1.875 4.54076 1.875 4.375C1.875 4.20924 1.94085 4.05027 2.05806 3.93306C2.17527 3.81585 2.33424 3.75 2.5 3.75H7.5ZM8.75 8.125C8.75 7.95924 8.68415 7.80027 8.56694 7.68306C8.44973 7.56585 8.29076 7.5 8.125 7.5C7.95924 7.5 7.80027 7.56585 7.68306 7.68306C7.56585 7.80027 7.5 7.95924 7.5 8.125V14.375C7.5 14.5408 7.56585 14.6997 7.68306 14.8169C7.80027 14.9342 7.95924 15 8.125 15C8.29076 15 8.44973 14.9342 8.56694 14.8169C8.68415 14.6997 8.75 14.5408 8.75 14.375V8.125ZM11.875 7.5C12.0408 7.5 12.1997 7.56585 12.3169 7.68306C12.4342 7.80027 12.5 7.95924 12.5 8.125V14.375C12.5 14.5408 12.4342 14.6997 12.3169 14.8169C12.1997 14.9342 12.0408 15 11.875 15C11.7092 15 11.5503 14.9342 11.4331 14.8169C11.3158 14.6997 11.25 14.5408 11.25 14.375V8.125C11.25 7.95924 11.3158 7.80027 11.4331 7.68306C11.5503 7.56585 11.7092 7.5 11.875 7.5ZM5.95 15.8787C6.01134 16.3279 6.23331 16.7395 6.5748 17.0376C6.9163 17.3357 7.35422 17.4999 7.8075 17.5H12.1925C12.646 17.5002 13.0842 17.3361 13.426 17.038C13.7677 16.7399 13.9899 16.3281 14.0513 15.8787L15.5338 5H4.46625L5.95 15.8787Z"
                                                                    fill="currentColor"
                                                                />
                                                            </svg>
                                                        </button>
                                                    </div>

                                                    {/* Row 2: quantity (left) + add-to-cart (right, fills remaining width) */}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Buttons row — dưới bảng, ngang hàng (responsive) */}
                                <div className="px-6 py-5 bg-white hidden sm:block">
                                    <div className="max-w-[1320px] mx-auto flex flex-col sm:flex-row items-start justify-start gap-4">
                                        <button
                                            type="button"
                                            onClick={() => router.visit("/products")}
                                            aria-label={t(
                                                "cart.continueShopping",
                                                "Continue Shopping"
                                            )}
                                            className="w-full sm:w-[216px] flex justify-center items-center gap-[12px] rounded-[43px] border border-primary bg-white py-3 px-4 text-[14px] font-poppins font-[500]  text-[#DB1A21] transition hover:bg-[#FFF4F4] hover:text-primary"
                                        >
                                            <img
                                                src={arrowLeftRed}
                                                alt={t("common.arrowLeftAlt", "Arrow left")}
                                            />
                                            {t("cart.continueShopping", "Continue Shopping")}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => {
                                                router.visit("/cart");
                                            }}
                                            className="rounded-[43px] bg-[#DB1A21] py-[12px] px-[40px] text-[16px] font-[500] text-white transition hover:bg-[#A8071A]"
                                        >
                                            {t("cart.goToCart", "Go To Cart")}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className=" bg-white px-6 py-12 text-center">
                                <img
                                    src={wishlistEmptyImg}
                                    alt={t("wishlist.empty.imageAlt", "Wishlist empty")}
                                    className="mx-auto h-[131px] w-auto object-contain"
                                />
                                <p className="mt-10 text-sm font-normal leading-[150%] tracking-[0px] text-center text-[#808080]">
                                    {t("wishlist.empty.title", "Your wishlist is empty")}
                                </p>

                                <Link
                                    href={homeHref}
                                    className="mt-[60px] hidden sm:inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-primary border border-primary transition hover:bg-[#fff2f2]"
                                >
                                    <svg
                                        width="16"
                                        height="16"
                                        viewBox="0 0 16 16"
                                        fill="none"
                                        xmlns="http://www.w3.org/2000/svg"
                                        aria-hidden="true"
                                        className="mr-1 shrink-0"
                                    >
                                        <path
                                            d="M9.5 14.2811V10.5311C9.5 10.3653 9.43415 10.2063 9.31694 10.0891C9.19973 9.9719 9.04076 9.90605 8.875 9.90605H6.375C6.20924 9.90605 6.05027 9.9719 5.93306 10.0891C5.81585 10.2063 5.75 10.3653 5.75 10.5311V14.2811C5.75 14.4468 5.68415 14.6058 5.56694 14.723C5.44973 14.8402 5.29076 14.9061 5.125 14.9061H1.375C1.20924 14.9061 1.05027 14.8402 0.933058 14.723C0.815848 14.6058 0.75 14.4468 0.75 14.2811V7.05449C0.751399 6.96799 0.770092 6.88265 0.804976 6.80349C0.839861 6.72433 0.890233 6.65295 0.953125 6.59355L7.20312 0.913864C7.31834 0.808457 7.46884 0.75 7.625 0.75C7.78116 0.75 7.93166 0.808457 8.04687 0.913864L14.2969 6.59355C14.3598 6.65295 14.4101 6.72433 14.445 6.80349C14.4799 6.88265 14.4986 6.96799 14.5 7.05449V14.2811C14.5 14.4468 14.4342 14.6058 14.3169 14.723C14.1997 14.8402 14.0408 14.9061 13.875 14.9061H10.125C9.95924 14.9061 9.80027 14.8402 9.68306 14.723C9.56585 14.6058 9.5 14.4468 9.5 14.2811Z"
                                            stroke="#DB1A21"
                                            strokeWidth="1.5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        />
                                    </svg>
                                    {t("wishlist.empty.backHome", "Back to Home")}
                                </Link>
                            </div>
                        )}
                    </section>
                </div>
            </StorefrontLayout>

            <ConfirmationDialog
                open={Boolean(pendingRemoveKey)}
                title={confirmTitle}
                description={confirmDescription}
                cancelLabel={confirmCancelLabel}
                confirmLabel={confirmRemoveLabel}
                onCancel={handleCancelRemove}
                onClose={handleCancelRemove}
                onConfirm={handleConfirmRemove}
            />
        </>
    );
}
