// import chatIcon from "@/images/products/chat.svg";
import ProductStars from "@/Components/Products/Show/ProductStars";
import { Link } from "@inertiajs/react";
import { useI18n } from "@/Contexts/I18nContext";

const fallbackSeller = {
    name: "Metmall Flagship",
    initials: "MF",
    followers: "120k",
    rating: 5,
};

export default function ProductSellerSection({ seller }) {
    const resolved = {
        ...fallbackSeller,
        ...(seller ?? {}),
    };
    const { t } = useI18n();
    const followersLabel = t("store.followers", "followers");
    const viewShopLabel = t("store.viewShop", "View Shop");

    const initials =
        resolved.initials ?? (resolved.name ? resolved.name.slice(0, 2).toUpperCase() : "MS");
    const logoUrl = resolved.logo ?? resolved.image ?? resolved.avatar ?? null;
    const ratingValue = Number(resolved.rating ?? fallbackSeller.rating);
    const roundedRating = Number.isNaN(ratingValue) ? 0 : ratingValue;
    const displayRating = roundedRating ? roundedRating.toFixed(1).replace(/\.0$/, "") : "0";
    return (
        <section className="mx-4 lg:mx-0 mt-6 rounded-[5px] border border-gray-100 bg-white p-4 shadow-[0_1px_6px_rgba(0,0,0,0.1)] lg:rounded-[5px] lg:p-6 lg:shadow-sm">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-4">
                <div className="flex items-center gap-3 lg:items-stretch lg:gap-4">
                    <div className="flex h-[62px] w-[62px] items-center justify-center overflow-hidden rounded-[8px] bg-rose-50 text-xl font-semibold text-primary lg:h-[89px] lg:w-[89px] lg:rounded-[5px]">
                        {logoUrl ? (
                            <img
                                src={logoUrl}
                                alt={resolved.name}
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            initials
                        )}
                    </div>
                    <div className="flex flex-col justify-center gap-1 lg:justify-start">
                        <p className="font-['Poppins'] font-medium text-[16px] leading-[150%] text-black lg:text-[20px]">
                            {resolved.name}
                        </p>
                        <div className="text-sm text-gray-500">
                            <div className="mt-1 flex items-center gap-2 lg:mt-3 lg:gap-3">
                                <ProductStars rating={roundedRating} size="sm" />
                                <span className="inline-flex h-4 items-center font-['Poppins'] text-[13px] leading-[16px] text-gray-500 lg:text-[12px]">
                                    {displayRating}
                                </span>
                            </div>
                            {resolved.followers && (
                                <p className="mt-1 font-['Poppins'] text-[14px] leading-[150%] text-gray-600 lg:mt-2">
                                    {resolved.followers} {followersLabel}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
                <div className="flex w-full h-[37px] gap-3 font-medium text-sm lg:w-[133px] lg:h-auto lg:flex-col lg:items-center lg:text-base">
                    {resolved.url ? (
                        <Link
                            href={resolved.url}
                            className="flex flex-1 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-900 shadow-[0_0_8px_rgba(0,0,0,0.15)] transition lg:min-h-0 lg:flex-none px-6 py-2 lg:text-gray-700 lg:w-full hover:border-primary hover:text-primary"
                        >
                            {viewShopLabel}
                        </Link>
                    ) : (
                        <span className="flex flex-1 items-center justify-center rounded-full border border-gray-200 bg-gray-50 text-gray-400 px-6 py-2 lg:w-full cursor-default">
                            {viewShopLabel}
                        </span>
                    )}
                    {/*
                        Temporarily hidden per request so it can be restored later.
                        <button
                            type="button"
                            className="flex flex-1 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 text-white transition hover:bg-secondary lg:min-h-0 lg:flex-none lg:py-2 lg:shadow-none lg:w-full"
                        >
                            <img src={chatIcon} alt="" aria-hidden="true" className="h-5 w-5" />
                            Chat
                        </button>
                    */}
                </div>
            </div>
        </section>
    );
}
