export default function ProductContent({ contentHtml }) {
    if (!contentHtml) {
        return <p className="text-gray-600">Content is not available for this product.</p>;
    }

    return (
        <div
            className="space-y-5 text-gray-700 lg:space-y-6 lg:text-gray-600"
            dangerouslySetInnerHTML={{ __html: contentHtml }}
        />
    );
}
