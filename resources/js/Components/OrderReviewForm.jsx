import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import ProductReviewCard, {
    MAX_IMAGE_BYTES,
    MAX_IMAGES,
    MAX_VIDEO_BYTES,
    MEDIA_TABS,
    VIDEO_MIME_WHITELIST,
} from "@/Components/OrderReview/ProductReviewCard";
import { showToast } from "@/utils/toast";
import { useI18n } from "@/Contexts/I18nContext";
import ArrowLeft from "@/assets/icons/arrow-left-red.svg";

const DEFAULT_REVIEW_PRODUCT_ID = 301;

const getReviewItemId = (item) =>
    item?.id ?? item?.product_variant_id ?? item?.product_id ?? item?.sku ?? item?.name ?? null;

const getReviewVariantId = (item) =>
    item?.product_variant_id ??
    item?.productVariantId ??
    item?.variant_id ??
    item?.variantId ??
    item?.variant?.id ??
    null;

const getReviewProductId = (item) =>
    item?.product_id ?? item?.productId ?? item?.product?.id ?? DEFAULT_REVIEW_PRODUCT_ID;

const createEmptyReview = (itemId) => ({
    itemId,
    rating: 4,
    comment: "",
    images: [],
    videoFile: null,
    activeTab: MEDIA_TABS.photos,
    isUploading: false,
});

export default function OrderReviewForm({ items = [], order, onCancel, onSubmitted }) {
    const { t } = useI18n();
    const [reviews, setReviews] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const orderId = useMemo(() => {
        const numericCode =
            Number(String(order?.orderNumber || order?.code || "").replace(/\D/g, "")) || 0;
        return numericCode;
    }, [order]);

    const productIdsByItemId = useMemo(() => {
        const mapping = {};
        (items || []).forEach((item) => {
            const itemId = getReviewItemId(item);
            if (!itemId) {
                return;
            }
            mapping[itemId] = getReviewProductId(item);
        });
        return mapping;
    }, [items]);

    const variantIdsByItemId = useMemo(() => {
        const mapping = {};
        (items || []).forEach((item) => {
            const itemId = getReviewItemId(item);
            if (!itemId) {
                return;
            }
            const variantId = getReviewVariantId(item);
            if (variantId) {
                mapping[itemId] = variantId;
            }
        });
        return mapping;
    }, [items]);

    const hasUploadsInProgress = useMemo(
        () => Object.values(reviews).some((review) => review?.isUploading),
        [reviews]
    );

    useEffect(() => {
        const initialReviews = {};
        (items || []).forEach((item) => {
            const itemId = getReviewItemId(item);
            if (!itemId) {
                return;
            }
            initialReviews[itemId] = createEmptyReview(itemId);
        });
        setReviews(initialReviews);
    }, [items, orderId]);

    const updateReview = (itemId, updater) => {
        if (!itemId) {
            return;
        }

        setReviews((previous) => {
            const current = previous[itemId] ?? createEmptyReview(itemId);
            const nextValue =
                typeof updater === "function" ? updater(current) : { ...current, ...updater };
            return { ...previous, [itemId]: nextValue };
        });
    };

    const getReview = (itemId) => reviews[itemId] ?? createEmptyReview(itemId);

    const normalizeUploadResult = (result, file) => {
        const fileId = result?.file_id ?? result?.file?.id ?? null;
        if (!fileId) {
            throw new Error(
                t("orders.review.errors.uploadMissingId", "Upload did not return a file id")
            );
        }

        return {
            fileId,
            url: result?.url ?? result?.file?.original_path ?? "",
            name: file?.name ?? result?.file?.original_path ?? `file-${fileId}`,
            type: result?.file?.type ?? file?.type ?? "image",
        };
    };

    const uploadToMediaService = async (file, targetId = DEFAULT_REVIEW_PRODUCT_ID) => {
        const reviewId = targetId || DEFAULT_REVIEW_PRODUCT_ID;

        const presignResp = await axios.post("/api/uploads/presign", {
            context: "review",
            review_id: reviewId,
            name: file.name,
            mime: file.type,
            size: file.size,
        });

        const { upload_url, path } = presignResp.data;

        const putResp = await fetch(upload_url, {
            method: "PUT",
            headers: {
                "Content-Type": file.type,
            },
            body: file,
        });

        if (!putResp.ok) {
            throw new Error(t("orders.review.errors.uploadFailed", "Upload failed"));
        }

        const confirmResp = await axios.post("/api/uploads/confirm", {
            context: "review",
            review_id: reviewId,
            path,
        });

        return confirmResp.data;
    };

    const handleAddImages = async (itemId, productId, files) => {
        const review = getReview(itemId);
        const slotsLeft = Math.max(0, MAX_IMAGES - review.images.length);

        if (!files?.length || slotsLeft <= 0 || review.isUploading) {
            return;
        }

        const toUpload = files.slice(0, slotsLeft);

        try {
            updateReview(itemId, (current) => ({ ...current, isUploading: true }));

            const uploaded = [];
            for (const file of toUpload) {
                if (!["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type)) {
                    throw new Error(
                        t("orders.review.errors.invalidImageType", "Invalid image type")
                    );
                }
                if (file.size > MAX_IMAGE_BYTES) {
                    throw new Error(
                        t("orders.review.errors.imageTooLarge", "Image size exceeds 5MB")
                    );
                }

                const result = await uploadToMediaService(file, productId);
                uploaded.push(normalizeUploadResult(result, file));
            }

            updateReview(itemId, (current) => ({
                ...current,
                images: [...current.images, ...uploaded].slice(0, MAX_IMAGES),
            }));
        } catch (error) {
            console.error(error);
            alert(
                error?.message ||
                    t("orders.review.errors.uploadImagesFailed", "Unable to upload images")
            );
        } finally {
            updateReview(itemId, (current) => ({ ...current, isUploading: false }));
        }
    };

    const handleAddVideo = async (itemId, productId, file) => {
        const review = getReview(itemId);
        if (!file || review.videoFile || review.isUploading) {
            return;
        }

        if (!VIDEO_MIME_WHITELIST.includes(file.type)) {
            alert(t("orders.review.errors.videoInvalidType", "Only MP4 or MOV videos are allowed"));
            return;
        }

        if (file.size > MAX_VIDEO_BYTES) {
            alert(t("orders.review.errors.videoTooLarge", "Video size exceeds 50MB"));
            return;
        }

        try {
            updateReview(itemId, (current) => ({ ...current, isUploading: true }));
            const result = await uploadToMediaService(file, productId);
            updateReview(itemId, (current) => ({
                ...current,
                videoFile: normalizeUploadResult(result, file),
            }));
        } catch (error) {
            console.error(error);
            alert(
                error?.message ||
                    t("orders.review.errors.uploadVideoFailed", "Unable to upload video")
            );
        } finally {
            updateReview(itemId, (current) => ({ ...current, isUploading: false }));
        }
    };

    const removeImage = (itemId, id) => {
        updateReview(itemId, (current) => ({
            ...current,
            images: current.images.filter((img) => (img.fileId ?? img.id) !== id),
        }));
    };

    const removeVideo = (itemId) => {
        updateReview(itemId, (current) => ({ ...current, videoFile: null }));
    };

    const handleSubmit = async () => {
        const payload = Object.values(reviews).map((review) => ({
            item_id: review.itemId,
            product_id: productIdsByItemId[review.itemId] ?? DEFAULT_REVIEW_PRODUCT_ID,
            product_variant_id: variantIdsByItemId[review.itemId] ?? null,
            rating: review.rating,
            content: review.comment,
            gallery: (review.images || []).map((img) => img.fileId).filter(Boolean),
            video_id: review.videoFile?.fileId ?? null,
        }));

        if (!payload.length) {
            return;
        }

        const hasEmptyComment = payload.some((review) => !String(review.content || "").trim());
        if (hasEmptyComment) {
            alert(
                t(
                    "orders.review.errors.emptyComment",
                    "Please share a comment for each review before submitting."
                )
            );
            return;
        }

        try {
            setIsSubmitting(true);
            await axios.post("/reviews", { reviews: payload });

            if (typeof onSubmitted === "function") {
                onSubmitted(payload);
            }

            showToast(t("orders.messages.thankYouRating"), { type: "success" });
            setReviews({});
        } catch (error) {
            console.error(error);
            const message =
                error?.response?.data?.message ??
                error?.response?.data?.errors?.reviews?.[0] ??
                t("orders.review.errors.submitFailed", "Unable to submit reviews right now.");
            alert(message);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="relative w-full max-w-[760px] rounded-[10px] bg-white sm:mx-auto">
            <h1 className="hidden lg:block text-2xl font-semibold text-[#1A1A1A]">
                {t("orders.review.title", "Share Your Experience")}
            </h1>

            <div className="lg:mt-6 space-y-5">
                {(items || []).length ? (
                    items.map((item) => {
                        const itemId = getReviewItemId(item);
                        if (!itemId) {
                            return null;
                        }

                        const review = getReview(itemId);
                        const productId = getReviewProductId(item);

                        return (
                            <ProductReviewCard
                                key={itemId}
                                item={item}
                                review={review}
                                onRatingChange={(rating) => updateReview(itemId, { rating })}
                                onCommentChange={(comment) => updateReview(itemId, { comment })}
                                onAddImages={(files) => handleAddImages(itemId, productId, files)}
                                onAddVideo={(file) => handleAddVideo(itemId, productId, file)}
                                onRemoveImage={(imageId) => removeImage(itemId, imageId)}
                                onRemoveVideo={() => removeVideo(itemId)}
                                onTabChange={(tab) => updateReview(itemId, { activeTab: tab })}
                            />
                        );
                    })
                ) : (
                    <p className="text-sm text-gray-500">
                        {t("orders.review.empty", "No products available for review.")}
                    </p>
                )}
            </div>

            <div className="mt-10 flex justify-between gap-4">
                <button
                    type="button"
                    onClick={onCancel}
                    className="w-1/2 lg:max-w-[228px] rounded-full flex justify-center gap-3 bg-white border border-[#DB1A21] py-[14px] lg:py-4 text-sm text-[#DB1A21] font-medium"
                >
                    <img
                        src={ArrowLeft}
                        alt={t("orders.review.backToOrderDetails", "Back to Order Details")}
                        className="h-5 w-5"
                    />
                    <span className="hidden lg:block">
                        {t("orders.review.backToOrderDetails", "Back to Order Details")}
                    </span>
                    <span className="lg:hidden">{t("orders.review.back", "Back")}</span>
                </button>
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={isSubmitting || hasUploadsInProgress}
                    className="w-1/2 lg:max-w-[228px] rounded-full flex justify-center bg-[#DB1A21] py-[14px] lg:py-4 text-sm lg:text-base font-medium text-white disabled:opacity-70"
                    aria-busy={isSubmitting}
                >
                    {isSubmitting
                        ? t("orders.review.submitting", "Submitting...")
                        : t("orders.review.submit", "Submit")}
                </button>
            </div>
        </div>
    );
}
