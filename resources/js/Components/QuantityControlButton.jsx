export const QuantityControlButton = ({
    quantity,
    onIncrement,
    onDecrement,
    min = 1,
    disabled = false,
    mobilePaddingClass = "p-[5px]",
    className = "",
}) => {
    const canDecrement = !disabled && quantity > min;
    const canIncrement = !disabled;

    return (
        <div
            className={`inline-flex items-center rounded-full border border-[#E6E6E6] bg-white ${mobilePaddingClass} lg:p-2 ${className}`}
        >
            <button
                type="button"
                onClick={onDecrement}
                className="h-[24px] w-[24px] lg:h-[34px] lg:w-[34px] text-[16px] lg:text-[20px] text-dark rounded-full transition bg-[#F2F2F2] hover:text-black disabled:text-[#666666] disabled:cursor-not-allowed"
                aria-label="Decrease quantity"
                disabled={!canDecrement}
            >
                −
            </button>
            <span className="w-10 text-center text-sm lg:text-[16px] text-dark leading-[150%]">
                {quantity}
            </span>
            <button
                type="button"
                onClick={onIncrement}
                className="h-[24px] w-[24px] lg:h-[34px] lg:w-[34px] text-[16px] lg:text-[20px] text-dark rounded-full transition bg-[#F2F2F2] hover:text-black disabled:text-[#666666] disabled:cursor-not-allowed"
                aria-label="Increase quantity"
                disabled={!canIncrement}
            >
                +
            </button>
        </div>
    );
};
