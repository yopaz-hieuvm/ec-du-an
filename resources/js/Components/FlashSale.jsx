import ViewAllButton from "./ui/ViewAllButton";
import titleFlashSale from "@/assets/icons/Title-FS.svg";
import Bannar from "@/assets/images/Bannar.png";
import { useI18n } from "@/Contexts/I18nContext";
import FlashSaleProductCard from "./FlashSaleProductCard";
import FlashSaleCountdown from "./FlashSaleCountdown";

const defaultCountdown = [
    { label: "HOURS", value: "00" },
    { label: "MINS", value: "00" },
    { label: "SECS", value: "00" },
];

export default function FlashSale({
    products = [],
    countdown = defaultCountdown,
    deadline,
    onViewAll,
}) {
    const { t } = useI18n();
    const endingLabel = t("flashSale.endingIn", "Ending in");
    const flashProducts = Array.isArray(products) ? products.slice(0, 5) : [];
    const showCountdown = Array.isArray(countdown) && countdown.length > 0;
    const showViewAllButton = typeof onViewAll === "function";

    return (
        <section className="bg-white lg:py-14">
            <div className="mx-auto max-w-[1320px] px-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-3 pb-8">
                    <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                        <img
                            src={titleFlashSale}
                            alt="Flash Sale"
                            className="lg:h-[45px] lg:w-auto h-[27px] w-[99px]"
                        />
                        <span className="hidden text-sm font-medium text-[#191C1F] sm:inline-flex lg:ml-[30px]">
                            {endingLabel}
                        </span>
                        {showCountdown && (
                            <FlashSaleCountdown countdown={countdown} deadline={deadline} />
                        )}
                    </div>
                    {showViewAllButton ? (
                        <ViewAllButton className="ml-auto" onClick={onViewAll} />
                    ) : null}
                </div>

                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:grid-cols-[250px_repeat(4,minmax(0,1fr))]">
                    <div className="relative h-full min-h-[260px] overflow-hidden rounded-[10px] sm:min-h-[300px] lg:min-h-0">
                        <img
                            src={Bannar}
                            alt="Flash Sale Banner"
                            className="absolute inset-0 h-full w-full object-cover"
                        />
                    </div>
                    {flashProducts.map((product, index) => {
                        const keyId =
                            product.flash_sale_item_id ?? product.dealId ?? product.id ?? index;

                        return (
                            <div
                                key={`flash-sale-product-${keyId}`}
                                className={`h-full ${index >= 3 ? "hidden md:block" : ""}`}
                            >
                                <FlashSaleProductCard product={product} />
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
