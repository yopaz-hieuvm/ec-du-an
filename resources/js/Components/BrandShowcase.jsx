import { Fragment, useMemo } from "react";

export default function BrandShowcase({ brands = [] }) {
    const marqueeBrands = useMemo(() => [...brands, ...brands], [brands]);

    if (!brands.length) {
        return null;
    }

    return (
        <section>
            <div className="mx-auto mt-[60px] max-w-[1320px] px-6 lg:py-12 bg-white">
                <div className="group overflow-hidden">
                    <div className="flex min-w-max items-center animate-brand-marquee group-hover:[animation-play-state:paused]">
                        {marqueeBrands.map((brand, index) => (
                            <Fragment key={`${brand.name}-${index}`}>
                                <div
                                    className="flex h-[60px] w-[140px] flex-none items-center justify-center px-4"
                                    aria-label={brand.name}
                                >
                                    {brand.image ? (
                                        <img
                                            src={brand.image}
                                            alt={brand.name}
                                            className="h-[60px] w-full object-contain transition duration-200"
                                            loading="lazy"
                                        />
                                    ) : (
                                        <span
                                            className={`text-center text-lg font-semibold tracking-tight ${
                                                brand.textClass ?? "text-gray-600"
                                            }`}
                                        >
                                            {brand.name}
                                        </span>
                                    )}
                                </div>
                                {index !== marqueeBrands.length - 1 ? (
                                    <span
                                        className="mx-6 h-9 w-px flex-none bg-gray-100"
                                        aria-hidden="true"
                                    />
                                ) : null}
                            </Fragment>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
