import ProductGallery from "./ProductDetail/ProductGallery";
import ProductImagePreview from "./ProductDetail/ProductImagePreview";
// import ProductInfoPanel from "./ProductDetail/ProductInfoPanel";

export default function ProductDetailView({ product }) {
    console.log(product.gallery);
    return (
        <div>
            <ProductGallery
                // productName={product?.name}
                gallery={product.gallery}
            />

            <div className="space-y-10">
                <div className="relative flex flex-col gap-6 lg:flex-row lg:items-start">
                    <ProductImagePreview
                        // productName={product?.name}
                        gallery={product.gallery}
                    />
                    {/* <ProductInfoPanel product={product} /> */}
                </div>
            </div>
        </div>
    );
}
