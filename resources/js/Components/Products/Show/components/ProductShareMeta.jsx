import { useMemo } from "react";
import facebookIcon from "@/assets/icons/facebook.svg";
import twitterIcon from "@/assets/icons/twitter.svg";
import pinterestIcon from "@/assets/icons/pinterest.svg";
import viewDetailIcon from "@/assets/icons/view-detail.svg";
import { useI18n } from "@/Contexts/I18nContext";
import compare from "@/assets/icons/compare-product.svg";
import compareRed from "@/assets/icons/compare-product-red.svg";
import useProductCompare from "@/hooks/useProductCompare";

export default function ProductShareMeta({ product, selectedVariant, attributes }) {
    const { t } = useI18n();
    const { isCompared, handleToggleCompare } = useProductCompare(product);
    const shareUrl = useMemo(() => {
        if (product?.share_url || product?.shareUrl) {
            return product.share_url ?? product.shareUrl;
        }

        if (product?.url || product?.href) {
            return product.url ?? product.href;
        }

        if (product?.slug && product?.id && typeof route === "function") {
            try {
                return route("product.show", {
                    slug: product.slug,
                    id: product.id,
                });
            } catch {
                // ignore routing failures
            }
        }

        if (typeof window !== "undefined") {
            return window.location.href;
        }

        return "";
    }, [product]);

    const handleCopyLink = () => {
        if (!shareUrl) {
            return;
        }

        if (navigator?.clipboard?.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
            return;
        }

        if (typeof document !== "undefined") {
            const textarea = document.createElement("textarea");
            textarea.value = shareUrl;
            textarea.setAttribute("readonly", "");
            textarea.style.position = "absolute";
            textarea.style.left = "-9999px";
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
        }
    };

    const handleShareNetwork = (network) => {
        if (!shareUrl || typeof window === "undefined") {
            return;
        }

        const encodedUrl = encodeURIComponent(shareUrl);
        const title = encodeURIComponent(product?.name ?? "");
        const shareMap = {
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${title}`,
            pinterest: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${title}`,
        };

        const target = shareMap[network];
        if (target) {
            window.open(target, "_blank", "noopener,noreferrer");
        }
    };

    const shareButtons = [
        {
            key: "facebook",
            label: "Facebook",
            icon: facebookIcon,
            onClick: () => handleShareNetwork("facebook"),
        },
        {
            key: "twitter",
            label: "Twitter",
            icon: twitterIcon,
            onClick: () => handleShareNetwork("twitter"),
        },
        {
            key: "pinterest",
            label: "Pinterest",
            icon: pinterestIcon,
            onClick: () => handleShareNetwork("pinterest"),
        },
    ];

    const productVariants = Array.isArray(product?.variants) ? product.variants : [];
    const skuValue =
        selectedVariant?.sku ??
        product?.sku ??
        productVariants.find((variant) => variant.is_default)?.sku ??
        productVariants[0]?.sku ??
        "N/A";
    const categoryLabel =
        product?.categories && product.categories.length > 0
            ? product.categories[0].name
            : "Uncategorized";
    const tagLabel = attributes
        .flatMap((attribute) => attribute.values.map((value) => value.label ?? value.value))
        .filter(Boolean)
        .join(", ");

    return (
        <div className="space-y-3 text-sm text-gray-600 mt-3">
            <div className="lg:flex lg:flex-wrap items-center justify-between gap-3 text-[#1A1A1A]">
                <button
                    type="button"
                    onClick={handleToggleCompare}
                    aria-pressed={isCompared}
                    className={`group inline-flex items-center gap-2 text-[14px] transition-colors md:hover:text-primary ${
                        isCompared ? "text-[#A8071A]" : "text-[#475156]"
                    }`}
                >
                    {isCompared ? (
                        <img src={compareRed} alt="" aria-hidden="true" className="h-6 w-6" />
                    ) : (
                        <span className="relative h-6 w-6">
                            <img
                                src={compare}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 h-6 w-6 opacity-100 transition-opacity md:group-hover:opacity-0"
                            />
                            <img
                                src={compareRed}
                                alt=""
                                aria-hidden="true"
                                className="absolute inset-0 h-6 w-6 opacity-0 transition-opacity md:group-hover:opacity-100"
                            />
                        </span>
                    )}
                    <span>
                        {isCompared
                            ? t("productCard.addedToCompare", "Added to your Compare")
                            : t("productCard.addToCompare", "Add to Compare")}
                    </span>
                </button>

                <div className="flex flex-wrap items-center gap-[10px] text-[#1A1A1A]">
                    <span className="text-[14px]">
                        {t("productDetail.shareLabel", "Share item:")}
                    </span>
                    <button
                        type="button"
                        onClick={handleCopyLink}
                        className="inline-flex items-center rounded-full text-[14px] font-medium transition-colors hover:text-primary"
                    >
                        <span
                            aria-hidden="true"
                            className="share-icon h-[20px] w-[20px]"
                            style={{ "--share-icon": `url(${viewDetailIcon})` }}
                        />
                    </button>
                    <div className="flex items-center gap-[10px]">
                        {shareButtons.map((button) => (
                            <button
                                key={button.key}
                                type="button"
                                onClick={button.onClick}
                                className="flex h-8 w-8 items-center justify-center rounded-full text-[#4D4D4D] transition-all duration-200 hover:bg-[#DB1A21] hover:text-white"
                                aria-label={button.label}
                            >
                                <span
                                    aria-hidden="true"
                                    className="share-icon h-[14px] w-[14px]"
                                    style={{
                                        "--share-icon": `url(${button.icon})`,
                                    }}
                                />
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            <div className="space-y-3 lg:pt-3 text-[14px] text-[#1A1A1A]">
                <p>
                    <span className="font-medium">{t("productDetail.fields.sku", "SKU:")}</span>{" "}
                    <span className="text-[#666666]">{skuValue}</span>
                </p>
                <p>
                    <span className="font-medium">
                        {t("productDetail.fields.category", "Category:")}
                    </span>{" "}
                    <span className="text-[#666666]">{categoryLabel}</span>
                </p>
                {tagLabel && (
                    <p>
                        <span className="font-medium">{t("productDetail.fields.tag", "Tag:")}</span>{" "}
                        <span className="text-[#666666]">{tagLabel}</span>
                    </p>
                )}
            </div>
        </div>
    );
}
