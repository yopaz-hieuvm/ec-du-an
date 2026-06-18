import StoreIcon from "@/assets/icons/flowbite-store.svg";
import CartItem from "./CartItem";
import { isItemSelectable } from "@/utils/cartAvailability";

const CartSellerSection = ({
    seller,
    selectedItems,
    onToggleSeller,
    onToggleItem,
    onIncrease,
    onDecrease,
    onRemoveItem,
}) => {
    const sellerItems = seller.items ?? [];
    const selectableItems = sellerItems.filter(isItemSelectable);
    const isSellerDisabled = selectableItems.length === 0;
    const isSellerChecked =
        selectableItems.length > 0 && selectableItems.every((item) => selectedItems.has(item.id));

    return (
        <section className="rounded-[10px] bg-white shadow-[0_0_12px_0_#0000001A]">
            <div className="flex items-start justify-between p-3 lg:px-6 lg:py-5">
                <div className="flex items-center gap-2">
                    <input
                        type="checkbox"
                        checked={isSellerChecked}
                        disabled={isSellerDisabled}
                        onChange={() => onToggleSeller(seller.id, !isSellerChecked)}
                        className="h-5 w-5 rounded border-gray-300 text-[#D71E28] focus:ring-[#D71E28] hover:cursor-pointer focus:outline-none focus:ring-0 focus:ring-offset-0
                                        focus-visible:outline-none focus-visible:ring-0 focus-visible:ring-offset-0
                                        !outline-none !ring-0 !ring-offset-0"
                    />
                    <img src={StoreIcon} alt="Store Icon" className="h-5 w-5 lg:h-6 lg:w-6 ml-1" />
                    <div>
                        <p className="text-[14px] font-[500] text-dark">{seller.name}</p>
                    </div>
                </div>
            </div>

            <div>
                {sellerItems.map((item, index) => {
                    const isChecked = selectedItems.has(item.id);
                    const isLast = index === sellerItems.length - 1;

                    return (
                        <CartItem
                            key={item.id}
                            item={item}
                            selected={isChecked}
                            isLast={isLast}
                            onToggle={() => onToggleItem(item.id, !isChecked)}
                            onIncrease={() => onIncrease(item.id)}
                            onDecrease={() => onDecrease(item.id)}
                            onRemove={() => onRemoveItem(item.id)}
                        />
                    );
                })}
            </div>
        </section>
    );
};
export default CartSellerSection;
