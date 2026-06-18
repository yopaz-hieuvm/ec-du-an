import { classNames } from "@/utils/classNames";

export default function ProductImagePreview({
    // productName,
    gallery,
    activeImage,
    onSelectImage,
}) {
    activeImage = gallery[0];
    console.log(gallery);
    console.log(activeImage);

    return (
        <div className="flex-1 lg:max-w-[580px]">
            <div className="overflow-hidden rounded-[5px]">
                {activeImage ? (
                    <div className="relative aspect-square w-full">
                        <img
                            src={activeImage}
                            // alt={productName}
                            className="h-full w-full object-cover"
                        />
                    </div>
                ) : null}
            </div>
            {gallery.length > 1 && (
                <div className="mt-4 flex gap-2 overflow-x-auto pb-2 lg:hidden">
                    {gallery.map((image, index) => {
                        const key = `${image}-mobile-${index}`;
                        const isActive = activeImage === image;
                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => onSelectImage(image)}
                                className={classNames(
                                    "relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border-2 transition focus:outline-none",
                                    isActive
                                        ? "border-[#EB001B]"
                                        : "border-transparent hover:border-gray-200"
                                )}
                            >
                                <img
                                    src={image}
                                    // alt={`${productName} ${index + 1}`}
                                    className="h-full w-full object-cover"
                                    loading="lazy"
                                />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
