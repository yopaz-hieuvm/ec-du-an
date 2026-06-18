import { QuantityControlButton } from "../QuantityControlButton";
import { RemoveButton } from "./RemoveButton";
import { useI18n } from "@/Contexts/I18nContext";
import { isItemOutOfStock, resolveStockCount } from "@/utils/cartAvailability";
import outOfStockIcon from "@/assets/icons/out-of-stock.svg";

const CartItem = ({
    item,
    selected = false,
    isLast = false,
    onToggle,
    onIncrease,
    onDecrease,
    onRemove,
}) => {
    const { t } = useI18n();
    const isChecked = selected;
    const parsedStock = resolveStockCount(item);
    const hasOnlyCount = Number.isFinite(parsedStock);
    const isOutOfStock = isItemOutOfStock(item);
    const unitPrice = item.unit_price_formatted ?? item.unit_price ?? "";
    const unitPriceValue = Number(item.unit_price ?? Number.NaN);
    const oldPriceValue = Number(item.old_price ?? Number.NaN);
    const hasOldPrice = Number.isFinite(oldPriceValue) && oldPriceValue > unitPriceValue;
    const oldPriceDisplay = item.old_price_formatted ?? item.old_price ?? "";
    const lineTotal = item.line_total_formatted ?? item.line_total ?? "";
    const productTextClass = isOutOfStock ? "text-gray-200" : "text-dark";
    const metaTextClass = isOutOfStock ? "text-gray-200" : "text-[#808080]";
    const priceTextClass = isOutOfStock ? "text-gray-200" : "text-dark";
    const imageStyle = isOutOfStock ? "grayscale" : "";
    const availabilityEl = (() => {
        if (isOutOfStock) {
            return (
                <span className="text-[#D71E28] opacity-50 text-[14px]">
                    {t("cart.outOfStock", "Out of stock")}
                </span>
            );
        }
        if (hasOnlyCount) {
            if (parsedStock > 5) {
                return <span className="text-[#389E0D]">{t("cart.inStock", "In stock")}</span>;
            }
            const onlyLabel = t("cart.onlyItems", {
                fallback: "Only {{count}} items left",
                values: { count: parsedStock },
            });
            return <span className="text-primary">{onlyLabel}</span>;
        }
        return <span className="text-[#389E0D]">{t("cart.inStock", "In stock")}</span>;
    })();

    return (
        <div
            className={`flex flex-col items-start xl:flex-row xl:items-center gap-3 border-t border-[#E6E6E6] bg-white px-3 py-[10px] lg:px-6 lg:py-4 ${isLast ? "rounded-b-[10px]" : ""}`}
            aria-disabled={isOutOfStock}
            data-out-of-stock={isOutOfStock ? "true" : "false"}
        >
            <div className={`flex items-center w-full ${isOutOfStock ? "gap-0" : "gap-3"}`}>
                {isOutOfStock ? null : (
                    <div className="flex items-center">
                        <input
                            checked={isChecked}
                            onChange={onToggle}
                            type="checkbox"
                            className="h-5 w-5 rounded border-gray-300 text-[#D71E28] focus:ring-[#D71E28] hover:cursor-pointer focus:outline-none focus:ring-0 focus:ring-offset-0
                                        focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0
                                        !outline-none !ring-0 !ring-offset-0"
                        />
                    </div>
                )}
                <div className="flex flex-row xl:w-[350px] gap-4 w-full">
                    <div className="relative flex-shrink-0 h-[82px] w-[82px] items-center justify-center overflow-hidden rounded-[6px] border-[0.5px] border-gray-100">
                        <img
                            src={item.image}
                            alt={item.product_name}
                            className={`h-full w-full object-cover ${imageStyle}`}
                        />
                        {isOutOfStock ? (
                            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
                                <img
                                    src={outOfStockIcon}
                                    alt=""
                                    aria-hidden="true"
                                    className="h-6 w-6"
                                />
                            </span>
                        ) : null}
                    </div>
                    <div className="flex flex-col gap-[6px] lg:gap-2 flex-1 w-full text-[14px] xl:max-w-[256px] justify-center">
                        <span
                            className={`${productTextClass} font-normal lg:font-[500] line-clamp-2 break-words`}
                        >
                            {item.product_name}
                        </span>
                        <div
                            className={`mt-1 flex flex-wrap gap-1 text-[10px] lg:text-[14px] ${metaTextClass} leading-[150%]`}
                        >
                            {item.variant_name}
                            {item.color ? <span>{item.color}</span> : null}
                        </div>
                        <span className="hidden text-[14px] xl:inline">{availabilityEl}</span>
                        <div className="flex w-full items-center gap-3 xl:hidden">
                            <span
                                className={`text-[14px] font-[500] lg:text-[16px] lg:font-[600] ${priceTextClass}`}
                            >
                                {unitPrice}
                            </span>
                            {isOutOfStock ? null : (
                                <div className="ml-auto">
                                    <QuantityControlButton
                                        quantity={item.quantity}
                                        onDecrement={onDecrease}
                                        onIncrement={onIncrease}
                                        disabled={isOutOfStock}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                {/* <RemoveButton onRemove={onRemove} classButton="ml-auto hidden lg:block" /> */}
            </div>
            {isOutOfStock ? (
                <div className="hidden gap-3 items-center w-full xl:flex xl:flex-1">
                    <div className="flex flex-col xl:flex-row xl:gap-[10px] items-start xl:items-center text-[14px] text-dark xl:w-[140px]">
                        <div className="flex items-center gap-2">
                            <span className={`font-[500] ${priceTextClass}`}>{unitPrice}</span>
                            {hasOldPrice ? (
                                <span className="text-[12px] font-normal text-gray-400 line-through">
                                    {oldPriceDisplay}
                                </span>
                            ) : null}
                        </div>
                    </div>
                    <div className="xl:w-[136px] invisible" aria-hidden="true" />
                    <div className="xl:w-[92px] invisible" aria-hidden="true" />
                </div>
            ) : (
                <div className="hidden gap-3 items-center w-full xl:flex xl:flex-1">
                    <div className="flex flex-col xl:flex-row xl:gap-[10px] items-start xl:items-center text-[14px] text-dark xl:w-[140px]">
                        <div className="flex items-center gap-2">
                            <span className={`font-[500] ${priceTextClass}`}>{unitPrice}</span>
                            {hasOldPrice ? (
                                <span className="text-[12px] font-normal text-gray-400 line-through">
                                    {oldPriceDisplay}
                                </span>
                            ) : null}
                        </div>
                    </div>
                    <div className="xl:w-[136px]">
                        <QuantityControlButton
                            quantity={item.quantity}
                            onDecrement={onDecrease}
                            onIncrement={onIncrease}
                            disabled={isOutOfStock}
                        />
                    </div>
                    <div className={`text-sm font-[500] ${priceTextClass} xl:w-[92px]`}>
                        {lineTotal}
                    </div>
                </div>
            )}
            <RemoveButton onRemove={onRemove} classButton="ml-auto hidden xl:block" />
        </div>
    );
};

export default CartItem;
