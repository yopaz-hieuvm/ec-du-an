const PromoBannerCard = ({ banner }) => (
    <div
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${banner.gradient ?? "from-rose-500 to-rose-700"} p-6 text-white shadow-lg`}
    >
        <div className="flex h-full flex-col gap-4">
            {banner.accent ? (
                <span className="inline-flex w-fit items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
                    {banner.accent}
                </span>
            ) : null}
            <div className="space-y-2">
                <h3 className="text-2xl font-bold leading-tight">{banner.title}</h3>
                {banner.description ? (
                    <p className="text-sm text-white/80">{banner.description}</p>
                ) : null}
            </div>
            {banner.cta ? (
                <a
                    href={banner.href ?? "#"}
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-2 text-sm font-semibold text-rose-600 transition hover:bg-rose-50"
                >
                    {banner.cta}
                    <span aria-hidden="true">→</span>
                </a>
            ) : null}
            {banner.image ? (
                <div className="mt-auto">
                    <img
                        src={banner.image}
                        alt={banner.title}
                        className="w-full rounded-2xl object-cover"
                        loading="lazy"
                        decoding="async"
                    />
                </div>
            ) : null}
        </div>
    </div>
);

export default function PromoBannerSection({ banners }) {
    if (!banners || banners.length === 0) {
        return null;
    }

    return (
        <section className="mx-auto mt-16 max-w-[1320px]">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {banners.map((banner) => (
                    <PromoBannerCard key={banner.id ?? banner.title} banner={banner} />
                ))}
            </div>
        </section>
    );
}
