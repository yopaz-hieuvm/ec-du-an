import { useId } from "react";
import compare from "@/assets/icons/compare.svg";
import compareRed from "@/assets/icons/compare-red.svg";
import eye from "@/assets/icons/eye.svg";
import hot from "@/assets/icons/hot.svg";
import notoFire from "@/assets/icons/noto_fire.svg";
import star from "@/assets/icons/star.svg";
import { useI18n } from "@/Contexts/I18nContext";
import useProductCardHandlers from "@/hooks/useProductCardHandlers";
import useProductCompare from "@/hooks/useProductCompare";
import useProductQuickView from "@/hooks/useProductQuickView";
import useProductWishlist from "@/hooks/useProductWishlist";
import ProductQuickView from "./ProductQuickView";
import AddToWishlistButton from "./product/AddToWishlistButton";

export default function ProductCard({ product, className = "", renderFooter }) {
    const { isCompared, handleToggleCompare } = useProductCompare(product);
    const { isWishlisted, handleToggleWishlist } = useProductWishlist(product);
    const { detailHref, handleNavigate, handleKeyDown } = useProductCardHandlers(product);
    const { isQuickViewOpen, openQuickView, closeQuickView, tooltipId } =
        useProductQuickView(product);
    const ratingValue = Number(product?.rating ?? 0);
    const soldLabel = product?.sold ?? "0";
    const { t } = useI18n();
    const soldPrefix = t("featuredProducts.sold", "Sold");
    const badgeLabel = product?.badge ?? (product?.is_hot ? "Hot" : null);
    const compareTooltipId = useId();
    const wishlistTooltipId = useId();
    const compareTooltipLabel = t("productCard.addToCompare", "Add To Compare");
    const wishlistTooltipLabel = isWishlisted
        ? t("productCard.removeFromWishlist", "Remove From Wishlist")
        : t("productCard.addToWishlist", "Add To Wishlist");
    const blurInteractiveElement = (event) => event.currentTarget?.blur();

    const footerContent = typeof renderFooter === "function" ? renderFooter(product) : null;
    const cardClassName = [
        "group flex h-full flex-col rounded-[5px] border border-transparent bg-white shadow-[1px_4px_14px_rgba(0,0,0,0.1)] transition hover:-translate-y-1 hover:[box-shadow:0_0_12px_rgba(219,26,33,0.32)] hover:shadow-2xl max-w-[280px]",
        className,
    ]
        .filter(Boolean)
        .join(" ");

    const cardContent = (
        <div
            className={cardClassName}
            onClick={handleNavigate}
            onKeyDown={handleKeyDown}
            role={detailHref ? "link" : undefined}
            tabIndex={detailHref ? 0 : undefined}
            style={{ cursor: detailHref ? "pointer" : "default" }}
        >
            <div className="relative w-full">
                <div className="relative aspect-square w-full overflow-hidden rounded-[5px]">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                        loading="lazy"
                        decoding="async"
                    />

                    <div className="pointer-events-none absolute inset-0 z-10 hidden flex-col items-end justify-start gap-2 p-2 opacity-0 transition duration-300 group-hover:pointer-events-auto group-hover:opacity-100 sm:flex sm:gap-3 sm:p-3">
                        <div className="relative">
                            <button
                                type="button"
                                aria-label={isCompared ? "Remove from compare" : "Add to compare"}
                                aria-pressed={isCompared}
                                aria-describedby={compareTooltipId}
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    handleToggleCompare();
                                }}
                                onMouseLeave={blurInteractiveElement}
                                onMouseUp={blurInteractiveElement}
                                className={`peer flex h-9 w-9 items-center justify-center rounded-full border border-white shadow-[0_4px_12px_rgba(15,23,42,0.18)] transition hover:bg-[#F6C6C8] sm:h-10 sm:w-10 ${
                                    isCompared ? "bg-[#FFF1F0] text-primary" : "bg-white"
                                }`}
                            >
                                <img
                                    src={isCompared ? compareRed : compare}
                                    alt="compare"
                                    className="h-5 w-5"
                                />
                            </button>
                            <span
                                id={compareTooltipId}
                                role="tooltip"
                                className="
                                    pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2
                                    z-20 whitespace-nowrap rounded-[2px] bg-black/75 px-2 py-1 text-xs font-medium text-white shadow
                                    opacity-0 translate-x-1 scale-95 transition duration-200
                                    peer-hover:translate-x-0 peer-hover:scale-100 peer-hover:opacity-100
                                    peer-focus-visible:translate-x-0 peer-focus-visible:scale-100 peer-focus-visible:opacity-100
                                    after:absolute after:left-full after:top-1/2 after:-translate-y-1/2
                                    after:border-4 after:border-l-[rgba(0,0,0,0.75)] after:border-transparent
                                "
                            >
                                {compareTooltipLabel}
                            </span>
                        </div>

                        <div className="relative">
                            <button
                                type="button"
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    openQuickView();
                                }}
                                className="peer flex h-9 w-9 items-center justify-center rounded-full border border-white bg-white shadow-[0_4px_12px_rgba(15,23,42,0.18)] transition hover:bg-[#F6C6C8] sm:h-10 sm:w-10"
                                aria-describedby={tooltipId}
                                onMouseLeave={blurInteractiveElement}
                                onMouseUp={blurInteractiveElement}
                            >
                                <img src={eye} alt="view" className="h-5 w-5" />
                            </button>
                            <span
                                id={tooltipId}
                                role="tooltip"
                                className="
                                    pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2
                                    rounded-[2px] bg-black/75 px-2 py-1 text-xs font-medium text-white shadow
                                    opacity-0 translate-x-1 scale-95 transition duration-200
                                    peer-hover:translate-x-0 peer-hover:scale-100 peer-hover:opacity-100
                                    peer-focus-visible:translate-x-0 peer-focus-visible:scale-100 peer-focus-visible:opacity-100
                                    after:absolute after:left-full after:top-1/2 after:-translate-y-1/2
                                    after:border-4 after:border-l-[rgba(0,0,0,0.75)] after:border-transparent
                                    whitespace-nowrap
                                "
                            >
                                Quick View
                            </span>
                        </div>

                        <div className="relative">
                            <AddToWishlistButton
                                isWishlisted={isWishlisted}
                                onToggle={handleToggleWishlist}
                                className="peer"
                                aria-describedby={wishlistTooltipId}
                                onMouseLeave={blurInteractiveElement}
                                onMouseUp={blurInteractiveElement}
                            />
                            <span
                                id={wishlistTooltipId}
                                role="tooltip"
                                className="
                                    pointer-events-none absolute right-full top-1/2 mr-2 -translate-y-1/2
                                    whitespace-nowrap rounded-[2px] bg-black/75 px-2 py-1 text-xs font-medium text-white shadow
                                    opacity-0 translate-x-1 scale-95 transition duration-200
                                    peer-hover:translate-x-0 peer-hover:scale-100 peer-hover:opacity-100
                                    peer-focus-visible:translate-x-0 peer-focus-visible:scale-100 peer-focus-visible:opacity-100
                                    after:absolute after:left-full after:top-1/2 after:-translate-y-1/2
                                    after:border-4 after:border-l-[rgba(0,0,0,0.75)] after:border-transparent
                                "
                            >
                                {wishlistTooltipLabel}
                            </span>
                        </div>
                    </div>
                </div>

                {badgeLabel && (
                    <span className="absolute top-[5px] left-0 -translate-x-[4px] flex justify-center">
                        <span className="relative inline-block">
                            <img src={hot} alt={badgeLabel} className="h-[35px] w-[70px] " />
                            <span className="absolute inset-0 -translate-x-2 flex items-center justify-center pt-[6px] pb-[13px] text-[12px] font-bold text-white">
                                <img src={notoFire} alt="badge icon" className="mr-1 h-3 w-3" />
                                {badgeLabel}
                            </span>
                        </span>
                    </span>
                )}
            </div>

            <div className={`mt-4 flex-1 px-3 sm:px-4 ${footerContent ? "mb-3" : "mb-[21px]"}`}>
                <h3 className="line-clamp-2 min-h-[48px] text-[16px] font-medium leading-6 text-gray-900">
                    {product.name}
                </h3>

                <div className="my-2 flex items-center gap-2 text-xs text-gray-500">
                    <img src={star} alt="star" className="mb-1 h-4 w-4" />
                    <span className="text-sm text-[#666666]">{ratingValue.toFixed(1)}</span>
                    <span className="h-1 w-1 rounded-full bg-gray-300" />
                    <span className="text-sm text-[#666666]">
                        {soldPrefix} {soldLabel}
                    </span>
                </div>

                <div className="items-center gap-2">
                    <p className="text-base md:text-[20px] font-medium text-primary">
                        {product.price_display}
                    </p>
                    <div className="flex items-center gap-2">
                        {product.old_price_display && (
                            <p className="text-sm md:text-[16px] text-[#929FA5] line-through">
                                {product.old_price_display}
                            </p>
                        )}
                        {product.discount && (
                            <span className="text-sm md:text-[16px] text-primary">
                                {product.discount}
                            </span>
                        )}
                    </div>
                </div>

                {footerContent ? <div className="mt-4">{footerContent}</div> : null}
            </div>
        </div>
    );

    return (
        <>
            {cardContent}

            <ProductQuickView open={isQuickViewOpen} onClose={closeQuickView} product={product} />
        </>
    );
}
