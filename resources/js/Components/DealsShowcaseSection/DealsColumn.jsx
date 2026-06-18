import DealCard from "./DealCard";

export default function DealsColumn({ title, products = [] }) {
    return (
        <div className="flex h-full flex-col gap-4 ">
            <h3 className="text-[18px] font-semibold leading-[150%] text-dark">{title}</h3>
            {products.slice(0, 6).map((product, index) => (
                <DealCard key={`${title}-${product.id ?? index}`} product={product} />
            ))}
        </div>
    );
}
