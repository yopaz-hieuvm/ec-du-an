import fire from "@/assets/icons/fire.svg";
import { useI18n } from "@/Contexts/I18nContext";

const resolveFlashMeta = ({ flashQuantity, flashSold, fallbackPercent, variant, t }) => {
    const hasFlashSale = flashQuantity > 0;
    const isSoldOut = hasFlashSale && flashSold >= flashQuantity;
    const percentage = hasFlashSale
        ? Math.min(100, Math.round((flashSold / flashQuantity) * 100))
        : (fallbackPercent ?? 0);

    let statusKey = "flashSale.status.justLaunched";
    let statusOptions = { fallback: "Just launched" };

    const almostSoldOut =
        hasFlashSale &&
        !isSoldOut &&
        flashSold > 0 &&
        (percentage >= 90 || flashQuantity - flashSold <= 1);

    if (!hasFlashSale || isSoldOut) {
        statusKey = "flashSale.status.outOfStock";
        statusOptions = { fallback: "Out of stock" };
    } else if (almostSoldOut) {
        statusKey = "flashSale.status.runningOut";
        statusOptions = { fallback: "Running out of stock" };
    } else if (flashSold > 0) {
        statusKey = "flashSale.status.sold";
        statusOptions = {
            fallback: "Sold {{count}}",
            values: { count: flashSold },
        };
    }

    const resolvedVariant =
        variant ??
        (isSoldOut || almostSoldOut
            ? "warning"
            : percentage >= 70
              ? "warning"
              : percentage >= 30
                ? "sold"
                : "launch");

    return {
        label: t(statusKey, statusOptions),
        percentage: isSoldOut || flashQuantity === 0 ? 100 : percentage,
        variant: resolvedVariant,
        icon: fire,
    };
};

export default function SaleProgressBar({
    product = null,
    className = "",
    minFillPercentage = 28,
}) {
    const { t } = useI18n();
    const flashSaleQuantity = Number(product?.flash_quantity ?? 0);
    const flashSaleSold = Number(product?.sold_quantity ?? 0);
    const fallbackPercent = Number(product?.progressPercent ?? 0);

    const meta = resolveFlashMeta({
        flashQuantity: flashSaleQuantity,
        flashSold: flashSaleSold,
        fallbackPercent,
        variant: product?.statusVariant,
        t,
    });

    const clamped = Math.max(0, Math.min(meta.percentage ?? 0, 100));
    const fillPercent = Math.min(
        100,
        Math.max(clamped, meta.label && meta.variant !== "launch" ? minFillPercentage : 0)
    );
    const isLaunch = meta.variant === "launch";

    return (
        <div
            className={`relative h-[24px] w-full overflow-hidden rounded-full bg-[#FFABAE] ${className}`}
        >
            <div
                role="progressbar"
                aria-valuenow={Math.round(clamped)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={meta.label}
                className="absolute inset-y-0 left-0 flex items-center bg-primary text-white transition-all"
                style={{ width: isLaunch ? "0%" : `${fillPercent}%` }}
            >
                {!isLaunch && meta.label && (
                    <span className="flex items-center gap-2 px-2 lg:px-3 whitespace-nowrap text-xs font-semibold">
                        <img src={meta.icon} alt="fire" className="h-4 w-4" />
                        <span className="text-[10px] lg:text-[12px]">{meta.label}</span>
                    </span>
                )}
            </div>

            {isLaunch && meta.label && (
                <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-white">
                    {meta.label}
                </span>
            )}
        </div>
    );
}
