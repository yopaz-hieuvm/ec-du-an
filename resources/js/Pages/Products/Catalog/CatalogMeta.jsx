import { Head } from "@inertiajs/react";

export default function CatalogMeta({ title, description, image }) {
    const resolvedTitle = title ?? "";
    const resolvedDescription = description ?? "";
    const resolvedImage = image ?? "";

    return (
        <Head title={resolvedTitle}>
            <meta name="description" content={resolvedDescription} />
            <meta property="og:title" content={resolvedTitle} />
            <meta property="og:description" content={resolvedDescription} />
            <meta property="og:image" content={resolvedImage} />
            <meta property="og:type" content="website" />
            <meta
                property="og:url"
                content={typeof window !== "undefined" ? window.location.href : ""}
            />
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={resolvedTitle} />
            <meta name="twitter:description" content={resolvedDescription} />
            <meta name="twitter:image" content={resolvedImage} />
        </Head>
    );
}
