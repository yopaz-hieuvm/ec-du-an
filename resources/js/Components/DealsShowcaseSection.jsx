import DealsColumn from "./DealsShowcaseSection/DealsColumn";
import BannerColumn from "./DealsShowcaseSection/BannerColumn";

export default function DealsShowcaseSection({ columns = [], banner }) {
    if (!columns.length && !banner) {
        return null;
    }

    return (
        <section className="mx-auto mt-16 max-w-[1320px] px-4">
            <div className="grid gap-6 lg:grid-cols-[repeat(4,_minmax(0,_1fr))] bg-white">
                {columns.map((column) => (
                    <DealsColumn
                        key={column.id ?? column.title}
                        title={column.title}
                        products={column.products}
                    />
                ))}
                <BannerColumn banner={banner} />
            </div>
        </section>
    );
}
