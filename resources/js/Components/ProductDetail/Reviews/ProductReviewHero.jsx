export default function ProductReviewHero({ heroImage, productName }) {
    if (!heroImage) {
        return null;
    }

    return (
        <div className="mt-6 overflow-hidden rounded-3xl">
            <img src={heroImage} alt={productName} className="w-full object-cover" />
        </div>
    );
}
