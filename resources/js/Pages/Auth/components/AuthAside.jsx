const FeatureIcon = ({ variant }) => {
    if (variant === "support") {
        return (
            <svg
                className="h-12 w-12 text-[#D71E28]"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M33 18a9 9 0 10-18 0v3H9a3 3 0 00-3 3v6a3 3 0 003 3h6v-6h-3v-3h6V18a6 6 0 0112 0v3h6v3h-3v6h6a3 3 0 003-3v-6a3 3 0 00-3-3h-6v-3z"
                    fill="currentColor"
                    fillOpacity="0.18"
                />
                <path
                    d="M31.5 34.5a7.5 7.5 0 01-14.8 1.5h4.3a3.25 3.25 0 006.5 0h4.5z"
                    fill="currentColor"
                />
            </svg>
        );
    }

    if (variant === "gifting") {
        return (
            <svg
                className="h-12 w-12 text-[#D71E28]"
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M42 22H6v18a2 2 0 002 2h32a2 2 0 002-2V22z"
                    fill="currentColor"
                    fillOpacity="0.18"
                />
                <path
                    d="M42 14h-8.2a5.8 5.8 0 10-4.63-9.3L24 6.5l-5.17-1.8A5.8 5.8 0 0014.2 14H6a2 2 0 00-2 2v4h40v-4a2 2 0 00-2-2z"
                    fill="currentColor"
                />
            </svg>
        );
    }

    return (
        <svg
            className="h-12 w-12 text-[#D71E28]"
            viewBox="0 0 48 48"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
        >
            <path d="M12 20l12-8 12 8v16H12V20z" fill="currentColor" fillOpacity="0.16" />
            <path d="M24 6l-18 12 4.5 3L24 12l13.5 9 4.5-3L24 6z" fill="currentColor" />
        </svg>
    );
};

const Highlight = ({ title, description }) => (
    <div className="flex items-start gap-4 rounded-2xl bg-white/70 p-5 shadow-sm backdrop-blur">
        <div className="mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFE3E3] text-[#D71E28]">
            <svg
                className="h-4 w-4"
                viewBox="0 0 20 20"
                fill="currentColor"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-7.5 7.5a1 1 0 01-1.414 0l-3.5-3.5a1 1 0 111.414-1.414L8.5 11.086l6.793-6.793a1 1 0 011.414 0z"
                    clipRule="evenodd"
                />
            </svg>
        </div>
        <div>
            <h3 className="text-base font-semibold text-dark">{title}</h3>
            <p className="mt-1 text-sm text-[#5A5A5A]">{description}</p>
        </div>
    </div>
);

export default function AuthAside({
    badgeText,
    badgeIcon = "support",
    title,
    description,
    features,
}) {
    return (
        <div className="space-y-10">
            {(badgeText || badgeIcon) && (
                <div className="inline-flex items-center gap-3 rounded-full bg-white/80 px-5 py-2 text-sm font-semibold text-[#D71E28] shadow-sm backdrop-blur">
                    <FeatureIcon variant={badgeIcon} />
                    <span>{badgeText}</span>
                </div>
            )}
            <div className="space-y-5">
                <h2 className="text-4xl font-semibold leading-tight text-dark">{title}</h2>
                <p className="text-base text-[#5A5A5A]">{description}</p>
            </div>
            {features?.length > 0 && (
                <div className="space-y-4">
                    {features.map((feature) => (
                        <Highlight
                            key={feature.title}
                            title={feature.title}
                            description={feature.description}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
