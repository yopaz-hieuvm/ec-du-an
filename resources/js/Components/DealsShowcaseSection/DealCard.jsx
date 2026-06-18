import { Link } from "@inertiajs/react";

export default function DealCard({ product }) {
    return (
        <Link href={product.url ?? "#"}>
            <div className="flex h-[142px] w-full items-center gap-2 px-3 self-stretch rounded-[5px] bg-white p-0 shadow-[0.743316px_2.97326px_10.4064px_rgba(0,0,0,0.1)] transition hover:shadow-[0px_0px_12px_rgba(219,26,33,0.32)]  md:flex-none">
                <div className="h-[100px] w-[100px] flex-shrink-0 overflow-hidden rounded-xl">
                    <img
                        src={product.image}
                        alt={product.name}
                        className="h-full w-full object-cover"
                    />
                </div>
                <div className="flex flex-1 flex-col gap-1">
                    <p className="h-[42px] line-clamp-2 flex-none text-[14px] font-medium leading-[1.5] text-dark">
                        {product.name}
                    </p>
                    <div className="flex flex-col items-start gap-1.5">
                        <span className="inline-flex h-[27px] flex-none text-[18px] font-medium leading-[1.5] text-primary">
                            {product.price_display}
                        </span>
                        <div className="flex items-center gap-2">
                            <span className="inline-flex h-[10px] flex-none items-center font-sans text-sm font-normal leading-5 text-[#929FA5] line-through not-italic">
                                {product.old_price_display}
                            </span>
                            <span className="inline-flex h-[21px] w-[36px] flex-none items-center justify-center font-sans text-[14px] font-normal leading-[150%] text-primary">
                                {product.discount}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </Link>
    );
}
