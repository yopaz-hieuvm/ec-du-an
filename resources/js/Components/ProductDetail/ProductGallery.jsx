import { useRef } from "react";
import arrowUpIcon from "@/assets/icons/arrow-up.svg";
import arrowDownIcon from "@/assets/icons/arrow-down.svg";
import { classNames } from "@/utils/classNames";

export default function ProductGallery({ productName, gallery, activeImage, onSelectImage }) {
    const scrollRef = useRef(null);

    if (!gallery?.length) {
        return (
            <div className="hidden h-full items-center justify-center text-sm text-gray-400 lg:flex">
                No image available
            </div>
        );
    }

    const scrollBy = (delta) => {
        if (!scrollRef.current) return;
        scrollRef.current.scrollBy({ top: delta, behavior: "smooth" });
    };

    return (
        <div className="hidden lg:flex w-[132px] min-w-[132px] flex-none flex-col items-center">
            <GalleryScrollButton
                icon={arrowUpIcon}
                label="Scroll gallery up"
                onClick={() => scrollBy(-120)}
            />

            <div
                ref={scrollRef}
                className="mt-2 flex h-[520px] w-full flex-col gap-2 overflow-y-auto overflow-x-hidden pr-1"
            >
                {gallery.map((image, index) => {
                    const key = `${image}-${index}`;
                    const isActive = activeImage === image;
                    return (
                        <button
                            key={key}
                            type="button"
                            onClick={() => onSelectImage(image)}
                            className={classNames(
                                "relative aspect-square w-[104px] flex-none overflow-hidden rounded-[5px] border transition focus:outline-none",
                                "mx-auto",
                                isActive
                                    ? "border-[#DB1A21]"
                                    : "border-transparent hover:border-gray-200"
                            )}
                        >
                            <img
                                src={image}
                                alt={productName}
                                className="h-full w-full object-cover bg-white"
                                loading="lazy"
                            />
                        </button>
                    );
                })}
            </div>

            <GalleryScrollButton
                icon={arrowDownIcon}
                label="Scroll gallery down"
                onClick={() => scrollBy(120)}
            />
        </div>
    );
}

const GalleryScrollButton = ({ icon, label, onClick }) => (
    <button
        type="button"
        className="flex h-6 w-6 items-center justify-center"
        aria-label={label}
        onClick={onClick}
    >
        <img src={icon} className="h-full w-full object-cover" alt="" />
    </button>
);
