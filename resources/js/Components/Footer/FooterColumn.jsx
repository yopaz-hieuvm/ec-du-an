import { Link } from "@inertiajs/react";

export default function FooterColumn({ title, items }) {
    return (
        <div className="w-full space-y-4 border-white/20 ">
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            <ul className="space-y-2 text-sm text-white">
                {items.map((item) => {
                    const entry = typeof item === "string" ? { label: item } : item;
                    const isDisabled = !entry?.href || entry?.disabled;
                    const baseClassName =
                        "group inline-flex flex-col transition-colors duration-200";
                    const className = isDisabled
                        ? `${baseClassName} text-white/60`
                        : `${baseClassName} text-white hover:text-white`;
                    const underlineClassName = isDisabled
                        ? "mt-1 h-px w-[50px] origin-left scale-x-0 rounded bg-white/40"
                        : "mt-1 h-px w-[50px] origin-left scale-x-0 rounded bg-white transition-transform duration-300 group-hover:scale-x-100";
                    const content = (
                        <>
                            <span>{entry?.label}</span>
                            <span className={underlineClassName} />
                        </>
                    );

                    return (
                        <li key={entry?.label}>
                            {isDisabled ? (
                                <span className={className} aria-disabled="true">
                                    {content}
                                </span>
                            ) : entry?.external ? (
                                <a
                                    href={entry.href}
                                    className={className}
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    {content}
                                </a>
                            ) : (
                                <Link href={entry.href} className={className}>
                                    {content}
                                </Link>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
