import walletRed from "@/assets/icons/wallet-red.svg";
import packageRed from "@/assets/icons/package-red.svg";
import truckRed from "@/assets/icons/truck-red.svg";
import { useI18n } from "@/Contexts/I18nContext";

export function OrderStatusRow() {
    const { t } = useI18n();

    return (
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col items-center gap-1">
                <span className="text-[#DB1A21]">
                    <img src={walletRed} alt="wallet" className="h-6 w-6" />
                </span>
                <span className="text-[10px] text-[#808080]">
                    {t("orders.statuses.waiting_payment", "Waiting for payment")}
                </span>
            </div>

            <div className="flex flex-col items-center gap-1">
                <span className="text-[#DB1A21]">
                    <img src={packageRed} alt="package" className="h-6 w-6" />
                </span>
                <span className="text-[10px] text-[#808080]">
                    {t("orders.statuses.waiting_confirmation", "Waiting for confirmation")}
                </span>
            </div>

            <div className="flex flex-col items-center gap-1">
                <span className="text-[#DB1A21]">
                    <img src={truckRed} alt="truck" className="h-6 w-6" />
                </span>
                <span className="text-[10px] text-[#808080]">
                    {t("orders.statuses.delivering", "Delivering")}
                </span>
            </div>
        </div>
    );
}
