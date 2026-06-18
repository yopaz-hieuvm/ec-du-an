import { OrderStatusRow } from "../Order/OrderStatusRow";
import AccountMenuItem from "./AccountMenuItem";
import orderIcon from "@/assets/icons/order-red.svg";
import { useI18n } from "@/Contexts/I18nContext";

export default function AccountOrdersCard() {
    const { t } = useI18n();

    return (
        <div className="rounded-xl border border-[#F0F0F0] bg-white p-4">
            <AccountMenuItem
                icon={<img src={orderIcon} className="h-5 w-5" />}
                label={t("account.navigation.orders", "Orders")}
                href={route("account.orders")}
                wrapperClassName="!shadow-none border-b border-[#E6E6E6] rounded-b-none !p-0 !pb-4"
            />

            <OrderStatusRow />
        </div>
    );
}
