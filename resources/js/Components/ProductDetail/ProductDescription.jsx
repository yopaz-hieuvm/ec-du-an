import { useI18n } from "@/Contexts/I18nContext";
import ProductContent from "@/Components/ProductContent";
import viewMoreIcon from "@/assets/icons/icon-view-more.svg";
import viewLessIcon from "@/assets/icons/icon-view-less.svg";

const COLLAPSED_DESC_HEIGHT = 600;

export default function ProductDescription({
    product,
    isDescExpanded,
    descMaxHeight,
    contentHeight,
    descContentRef,
    descSectionRef,
    toggleDescription,
}) {
    const { t } = useI18n();
    const hasOverflow = contentHeight > COLLAPSED_DESC_HEIGHT;

    return (
        <div className="relative lg:bg-transparent lg:p-0" ref={descSectionRef}>
            <div
                ref={descContentRef}
                className={`transition-[max-height] duration-500 ease-in-out ${!isDescExpanded ? "overflow-hidden" : ""}`}
                style={{
                    maxHeight: isDescExpanded ? `${descMaxHeight}px` : `${COLLAPSED_DESC_HEIGHT}px`,
                }}
            >
                <ProductContent contentHtml={product?.content ?? product?.description ?? ""} />
                {product?.features?.length ? (
                    <ol className="list-decimal space-y-3 pl-6">
                        {product.features.map((feature, idx) => (
                            <li key={`${feature.title}-${idx}`}>
                                <strong className="text-gray-900">{feature.title}:</strong>{" "}
                                <span>{feature.description}</span>
                            </li>
                        ))}
                    </ol>
                ) : null}
                {product?.heroImage ? (
                    <div className="mt-4 overflow-hidden rounded-2xl lg:mt-6 lg:rounded-3xl">
                        <img
                            src={product.heroImage}
                            alt={product.name}
                            className="w-full object-cover"
                        />
                    </div>
                ) : null}
            </div>

            {hasOverflow && !isDescExpanded ? (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-white via-white/80 to-transparent" />
            ) : null}

            {hasOverflow ? (
                <div
                    className={`flex justify-center ${
                        isDescExpanded
                            ? "relative mt-6"
                            : "pointer-events-none absolute inset-x-0 bottom-12 translate-y-1/2"
                    }`}
                >
                    <button
                        type="button"
                        onClick={toggleDescription}
                        className="ml-[6px] pointer-events-auto inline-flex items-center gap-2 rounded-[5px] px-4 py-2 font-sans text-[16px] font-semibold leading-[120%] transition lg:rounded-[5px] border border-[#DB1A21] bg-white text-[#DB1A21] shadow-[0_0_14px_rgba(0,0,0,0.15)] lg:hover:bg-[#FFF4F4]"
                    >
                        {isDescExpanded
                            ? t("detailTabs.viewLess", "View Less")
                            : t("detailTabs.viewDetails", "View details")}
                        {isDescExpanded ? (
                            <img src={viewLessIcon} alt="" aria-hidden className="h-5 w-5" />
                        ) : (
                            <img src={viewMoreIcon} alt="" aria-hidden className="h-5 w-5" />
                        )}
                    </button>
                </div>
            ) : null}
        </div>
    );
}
