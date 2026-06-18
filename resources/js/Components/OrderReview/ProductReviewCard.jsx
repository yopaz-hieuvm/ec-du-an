import { useRef, useState } from "react";
import star from "@/assets/icons/star.svg";
import starGray from "@/assets/icons/star-gray-outline.svg";
import photo from "@/assets/icons/photo.svg";
import video from "@/assets/icons/video.svg";
import cameraOutline from "@/assets/icons/camera-outline.svg";
import closeWhite from "@/assets/icons/multiple.svg";
import { useI18n } from "@/Contexts/I18nContext";

export const MAX_IMAGES = 5;
export const MAX_VIDEO = 1;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
export const MEDIA_TABS = {
    photos: "photos",
    video: "video",
};

export const VIDEO_MIME_WHITELIST = ["video/mp4", "video/quicktime"];

const ratingLabelKeys = {
    1: "orders.review.ratingLabels.terrible",
    2: "orders.review.ratingLabels.poor",
    3: "orders.review.ratingLabels.average",
    4: "orders.review.ratingLabels.good",
    5: "orders.review.ratingLabels.excellent",
};
const ratingLabelFallbacks = {
    1: "Terrible",
    2: "Poor",
    3: "Average",
    4: "Good",
    5: "Excellent",
};

const ProductHeader = ({ item }) => (
    <div className="flex items-center gap-3">
        <div className="h-12 w-12 overflow-hidden rounded-lg border border-gray-100 bg-gray-50">
            <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
        </div>
        <div className="flex flex-col gap-2">
            <p className="text-sm text-[#1A1A1A]">{item.name}</p>
            {item.variant ? <p className="text-xs text-[#808080]">{item.variant}</p> : null}
        </div>
    </div>
);

const RatingStars = ({ rating = 0, total = 5, onChange, onHover, onLeave, t }) => (
    <div className="flex items-center justify-center gap-1" onMouseLeave={() => onLeave?.()}>
        {Array.from({ length: total }, (_, index) => {
            const value = index + 1;
            const isFilled = value <= rating;
            return (
                <button
                    key={`star-${value}`}
                    type="button"
                    className="h-10 w-10"
                    onClick={() => onChange?.(value)}
                    onMouseEnter={() => onHover?.(value)}
                    aria-label={
                        value > 1
                            ? t("orders.review.rateStars", {
                                  fallback: `Rate ${value} stars`,
                                  values: { count: value },
                              })
                            : t("orders.review.rateStar", {
                                  fallback: `Rate ${value} star`,
                                  values: { count: value },
                              })
                    }
                >
                    <img
                        src={isFilled ? star : starGray}
                        alt={
                            isFilled
                                ? t("orders.review.filledStarAlt", "Filled star")
                                : t("orders.review.emptyStarAlt", "Empty star")
                        }
                        className="h-10 w-10"
                    />
                </button>
            );
        })}
    </div>
);

const ReviewRatingField = ({ value, hoveredValue, onChange, onHover, onLeave, t }) => {
    const displayRating = hoveredValue ?? value;
    const ratingLabelKey = ratingLabelKeys[displayRating];
    const ratingLabelFallback = ratingLabelFallbacks[displayRating];

    return (
        <div className="mt-6">
            <p className="text-sm lg:text-base font-medium text-gray-900">
                {t("orders.review.rateExperience", "Rate your experience")}
            </p>
            <div className="mt-4 rounded-xl border border-[#FFFFB8] bg-[#FDFDF0] p-4">
                <RatingStars
                    rating={displayRating}
                    onChange={onChange}
                    onHover={onHover}
                    onLeave={onLeave}
                    t={t}
                />
                <p className="mt-4 text-center text-sm text-[#1A1A1A]">
                    {ratingLabelKey
                        ? t(ratingLabelKey, ratingLabelFallback || "Select a rating")
                        : t("orders.review.selectRating", "Select a rating")}
                </p>
            </div>
        </div>
    );
};

const ReviewTextField = ({ value, onChange, maxLength = 1000, t }) => (
    <div className="mt-6">
        <label className="text-sm lg:text-base font-medium text-gray-900">
            {t("orders.review.writeReview", "Write your review")}{" "}
            <span className="text-[#DB1A21]">*</span>
        </label>
        <textarea
            rows={4}
            maxLength={maxLength}
            value={value}
            onChange={(event) => onChange?.(event.target.value)}
            placeholder={t(
                "orders.review.reviewPlaceholder",
                "Tell us about your experience with this product. What did you love? What could be improved? Be specific and helpful!"
            )}
            className="min-h-[106px] mt-3 w-full rounded-md border border-[#E6E6E6] bg-white px-4 py-3 text-xs lg:text-sm text-gray-700 placeholder:text-[#CCCCCC] focus:border-[#DB1A21] focus:outline-none"
        />
        <div className="text-right mt-1 text-[10px] lg:text-xs text-[#808080]">
            {value.length}/{maxLength} {t("orders.review.characters", "characters")}
        </div>
    </div>
);

const ReviewMediaField = ({
    images,
    videoFile,
    onAddImages,
    onAddVideo,
    onRemoveImage,
    onRemoveVideo,
    isUploading,
    slotsLeft,
    videoSlotLeft,
    activeTab,
    onTabChange,
    t,
}) => {
    const imageInputRef = useRef(null);
    const videoInputRef = useRef(null);

    return (
        <div className="mt-4">
            <p className="text-sm lg:text-base font-medium text-gray-900">
                {t("orders.review.addMedia", "Add photos & videos")}
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-full bg-[#E6E6E6] p-[6px]">
                <button
                    type="button"
                    onClick={() => onTabChange?.(MEDIA_TABS.photos)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs lg:text-sm text-[#1A1A1A] ${
                        activeTab === MEDIA_TABS.photos ? "bg-white" : "bg-transparent"
                    }`}
                >
                    <img
                        src={photo}
                        alt={t("orders.review.photos", "Photos")}
                        className="h-4 w-4 lg:h-5 lg:w-5"
                    />
                    {t("orders.review.photos", "Photos")}
                </button>
                <button
                    type="button"
                    onClick={() => onTabChange?.(MEDIA_TABS.video)}
                    className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-2 text-xs lg:text-sm text-[#1A1A1A] ${
                        activeTab === MEDIA_TABS.video ? "bg-white" : "bg-transparent"
                    }`}
                >
                    <img
                        src={video}
                        alt={t("orders.review.video", "Video")}
                        className="h-4 w-4 lg:h-5 lg:w-5"
                    />
                    {t("orders.review.video", "Video")}
                </button>
            </div>

            <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(event) => onAddImages?.(Array.from(event.target.files || []))}
            />

            <input
                ref={videoInputRef}
                type="file"
                accept={VIDEO_MIME_WHITELIST.join(",")}
                className="hidden"
                onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (file) {
                        onAddVideo?.(file);
                    }
                }}
            />

            {images.length > 0 || videoFile ? (
                <div className="mt-5 flex flex-wrap gap-3">
                    {images.map((item) => (
                        <div
                            key={item.fileId ?? item.id}
                            className="relative h-[140px] w-[140px] rounded-lg border border-gray-100"
                        >
                            <img
                                src={item.url}
                                alt={item.name}
                                className="rounded-md h-full w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => onRemoveImage?.(item.fileId ?? item.id)}
                                className="absolute -top-2 -right-2 flex h-6 w-6 p-2 items-center justify-center rounded-full bg-[#DB1A21] shadow-sm"
                                aria-label={t("orders.review.removePhoto", "Remove photo")}
                            >
                                <img src={closeWhite} alt="" className="h-[10px] w-[10px]" />
                            </button>
                        </div>
                    ))}

                    {videoFile ? (
                        <div className="relative h-[140px] w-[140px] rounded-lg border border-gray-100 bg-black">
                            <video
                                src={videoFile.url}
                                controls
                                className="rounded-md h-full w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={onRemoveVideo}
                                className="absolute -top-2 -right-2 flex h-6 w-6 p-2 items-center justify-center rounded-full bg-[#DB1A21] shadow-sm"
                                aria-label={t("orders.review.removeVideo", "Remove video")}
                            >
                                <img src={closeWhite} alt="" className="h-[10px] w-[10px]" />
                            </button>
                        </div>
                    ) : null}
                </div>
            ) : null}

            {activeTab === MEDIA_TABS.photos ? (
                <button
                    type="button"
                    disabled={isUploading || slotsLeft <= 0}
                    onClick={() => imageInputRef.current?.click()}
                    className="mt-5 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[#CCCCCC] p-[30px] text-center disabled:opacity-75"
                >
                    <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#FFF1F0]">
                        <img
                            src={cameraOutline}
                            alt={t("orders.review.uploadAlt", "Upload")}
                            className="h-[12px] w-[15px]"
                        />
                    </span>
                    <span className="text-sm lg:text-base font-medium text-[#1A1A1A]">
                        {t("orders.review.uploadPhotos", "Click to upload photos")}
                    </span>
                    <span className="text-xs lg:text-sm text-[#666666]">
                        {t("orders.review.uploadPhotosHint", {
                            fallback: "PNG, JPG up to 10MB ({{count}} slots left)",
                            values: { count: slotsLeft },
                        })}
                    </span>
                </button>
            ) : (
                <button
                    type="button"
                    disabled={isUploading || videoSlotLeft <= 0}
                    onClick={() => videoInputRef.current?.click()}
                    className="mt-5 flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-gray-200 px-4 py-6 text-center disabled:opacity-75"
                >
                    <span className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#FFF1F0]">
                        <img
                            src={video}
                            alt={t("orders.review.uploadVideoAlt", "Upload video")}
                            className="h-4 w-4 lg:h-5 lg:w-5"
                        />
                    </span>
                    <span className="text-sm lg:text-base font-medium text-[#1A1A1A]">
                        {t("orders.review.uploadVideo", "Click to upload video")}
                    </span>
                    <span className="text-xs lg:text-sm text-[#666666]">
                        {t("orders.review.uploadVideoHint", {
                            fallback: "MP4 or MOV up to 50MB ({{count}} slot left)",
                            values: { count: videoSlotLeft },
                        })}
                    </span>
                </button>
            )}
        </div>
    );
};

export default function ProductReviewCard({
    item,
    review,
    onRatingChange,
    onCommentChange,
    onAddImages,
    onAddVideo,
    onRemoveImage,
    onRemoveVideo,
    onTabChange,
}) {
    const { t } = useI18n();
    const rating = review?.rating ?? 0;
    const comment = review?.comment ?? "";
    const images = review?.images ?? [];
    const videoFile = review?.videoFile ?? null;
    const activeTab = review?.activeTab ?? MEDIA_TABS.photos;
    const isUploading = Boolean(review?.isUploading);
    const slotsLeft = Math.max(0, MAX_IMAGES - images.length);
    const videoSlotLeft = videoFile ? 0 : MAX_VIDEO;
    const [hoverRating, setHoverRating] = useState(null);

    return (
        <article className="rounded-md shadow-[0px_1px_6px_0px_rgba(0,0,0,0.12)] bg-white p-4 lg:p-6">
            <ProductHeader item={item} />
            <ReviewRatingField
                value={rating}
                hoveredValue={hoverRating}
                onChange={onRatingChange}
                onHover={setHoverRating}
                onLeave={() => setHoverRating(null)}
                t={t}
            />
            <ReviewTextField value={comment} onChange={onCommentChange} t={t} />
            <ReviewMediaField
                images={images}
                videoFile={videoFile}
                onAddImages={onAddImages}
                onAddVideo={onAddVideo}
                onRemoveImage={onRemoveImage}
                onRemoveVideo={onRemoveVideo}
                isUploading={isUploading}
                slotsLeft={slotsLeft}
                videoSlotLeft={videoSlotLeft}
                activeTab={activeTab}
                onTabChange={onTabChange}
                t={t}
            />
        </article>
    );
}
