import arrowLeftIcon from "@/assets/icons/chevron-left.svg";
import arrowRightIcon from "@/assets/icons/chevron-right.svg";

export default function ProductImageDisplay({
    image,
    alt,
    gallery = [],
    activeIndex = 0,
    onSelect,
    onPrev,
    onNext,
}) {
    const hasGallery = Array.isArray(gallery) && gallery.length > 0;
    const canNavigate = hasGallery && gallery.length > 1;
    const handlePrev = () => onPrev?.();
    const handleNext = () => onNext?.();

    return (
        <div className="image flex w-full shrink-0 justify-center md:w-[584px]">
            <div className="relative w-full max-w-[420px] md:max-w-none">
                <div className="relative w-full aspect-square overflow-hidden rounded-lg bg-white shadow-[0_10px_30px_rgba(0,0,0,0.05)] md:mr-6 md:rounded md:shadow-none">
                    {canNavigate ? (
                        <>
                            <button
                                type="button"
                                aria-label="Previous image"
                                onClick={handlePrev}
                                className="absolute left-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center transition md:hidden"
                            >
                                <img src={arrowLeftIcon} alt="" className="h-4 w-4" />
                            </button>
                            <button
                                type="button"
                                aria-label="Next image"
                                onClick={handleNext}
                                className="absolute right-3 top-1/2 z-10 flex -translate-y-1/2 items-center justify-center transition md:hidden"
                            >
                                <img src={arrowRightIcon} alt="" className="h-4 w-4" />
                            </button>
                        </>
                    ) : null}
                    <img
                        src={image}
                        alt={alt ?? "Product image"}
                        className="h-full w-full aspect-square object-contain md:object-cover"
                    />
                </div>

                {hasGallery ? (
                    <div className="mt-3 flex items-center justify-start gap-3 overflow-x-auto md:hidden scrollbar-hide">
                        {gallery.map((item, index) => {
                            const isActive = index === activeIndex;
                            return (
                                <button
                                    key={`mobile-thumb-${index}`}
                                    type="button"
                                    onClick={() => onSelect?.(index)}
                                    className={`h-16 w-16 flex-shrink-0 overflow-hidden rounded-[6px] bg-gray-50 transition ${
                                        isActive ? "border-[0.7px] border-primary" : ""
                                    }`}
                                    aria-label={`Select image ${index + 1}`}
                                    aria-current={isActive ? "true" : "false"}
                                >
                                    <img
                                        src={item}
                                        alt={`${alt ?? "Product"} thumbnail ${index + 1}`}
                                        className="h-full w-full object-cover"
                                    />
                                </button>
                            );
                        })}
                    </div>
                ) : null}
            </div>
        </div>
    );
}
