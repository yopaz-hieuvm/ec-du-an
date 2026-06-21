export default function FeatureBannerPair({ items = [] }) {
    if (!items.length) {
        return null;
    }

    return (
        <section className="mx-auto mt-16 max-w-[1320px] px-4">
            <div className="grid gap-6 md:grid-cols-2">
                {items.map((item) => (
                    <a
                        key={item.alt}
                        href={item.href ?? "#"}
                        className="group block overflow-hidden rounded-xl shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                    >
                        <img
                            src={item.image}
                            alt={item.alt}
                            className="h-full w-full object-cover rounded-xl transition duration-300 group-hover:scale-[1.02]"
                            loading="lazy"
                            decoding="async"
                        />
                    </a>
                ))}
            </div>
        </section>
    );
}
