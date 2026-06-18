import { useEffect, useState } from "react";
import axios from "axios";
import { Head, useForm, router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import contactImage from "@/assets/images/contact/contact.png";
import addressIcon from "@/assets/images/contact/address.svg";
import phoneIcon from "@/assets/images/contact/phone.svg";
import mailIcon from "@/assets/images/contact/mail.svg";
import socialIcon from "@/assets/images/contact/social.svg";
import facebookIcon from "@/assets/images/contact/facebook.svg";
import instagramIcon from "@/assets/images/contact/instagram.svg";
import twitterIcon from "@/assets/images/contact/twitter.svg";
import pinterestIcon from "@/assets/images/contact/pinterest.svg";
import userIcon from "@/assets/images/contact/user.svg";
import emailIcon from "@/assets/images/contact/email.svg";
import topicIcon from "@/assets/images/contact/topic.svg";
import orderIcon from "@/assets/images/contact/order.svg";
import uploadIcon from "@/assets/images/contact/upload.svg";
import closeWhite from "@/assets/icons/multiple.svg";
import Modal from "@/Components/Modal";
import homeIcon from "@/assets/icons/home.svg";
import SubjectDropdown from "./SubjectDropdown";
import { useI18n } from "@/Contexts/I18nContext";

const socialLinks = [
    { label: "Facebook", icon: facebookIcon, href: "https://www.facebook.com" },
    { label: "Twitter", icon: twitterIcon, href: "https://www.twitter.com" },
    { label: "Instagram", icon: instagramIcon, href: "https://www.instagram.com" },
    { label: "Pinterest", icon: pinterestIcon, href: "https://www.pinterest.com" },
];

const inputBaseClasses =
    "w-full rounded-md border border-[#E6E6E6] bg-white px-4 py-3 text-sm placeholder:text-[#CCCCCC] transition focus:border-[#DB1A21] focus:ring-2 focus:ring-[#DB1A21]/15 focus:outline-none";

const MAX_ATTACHMENTS = 3;
const MAX_FILE_BYTES = 5 * 1024 * 1024;
const IMAGE_MIME_WHITELIST = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const DOCUMENT_MIME_WHITELIST = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

const maskStyles = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    maskSize: "contain",
    WebkitMaskSize: "contain",
};

const isImageMime = (mime = "") => IMAGE_MIME_WHITELIST.includes(mime);
const isDocumentMime = (mime = "") => DOCUMENT_MIME_WHITELIST.includes(mime);

const normalizeUploadResult = (result, file) => {
    const fileId = result?.file_id ?? result?.file?.id ?? null;
    if (!fileId) {
        throw new Error("Upload did not return a file id");
    }

    return {
        fileId,
        url: result?.url ?? result?.file?.original_path ?? "",
        name: file?.name ?? result?.file?.original_path ?? `file-${fileId}`,
        mime: result?.file?.mime ?? file?.type ?? "file",
    };
};

function Field({ label, required, icon, error, children }) {
    return (
        <label className="block">
            <div className="mb-2 flex items-center gap-1 text-sm text-[#999999]">
                <span>{label}</span>
                {required && <span className="text-[#DB1A21]">*</span>}
            </div>
            <div className="relative">
                {icon ? (
                    <div className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 z-10">
                        <img src={icon} alt="" className="h-4 w-4" />
                    </div>
                ) : null}
                {children}
            </div>
            {error ? <p className="mt-2 text-xs text-[#DB1A21]">{error}</p> : null}
        </label>
    );
}

export default function ContactIndex({ meta = {} }) {
    const [uploadedImages, setUploadedImages] = useState([]);
    const [uploadedDocument, setUploadedDocument] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [uploadError, setUploadError] = useState("");
    const [uploadContextId] = useState(() => Date.now());
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: "",
        email: "",
        subject: "",
        seller_order_number: "",
        message: "",
        images: [],
        file_id: null,
        locale: "",
    });
    const { t, language } = useI18n();
    const imageSlotsLeft = Math.max(0, MAX_ATTACHMENTS - uploadedImages.length);
    const contactTexts = {
        title: t("contactPage.title", "Contact us"),
        description: t(
            "contactPage.description",
            "Have questions about an order? Reach our team for quick help via phone, email, or the contact form."
        ),
        heading: t("contactPage.heading", "We're here to help"),
        subheading: t(
            "contactPage.subheading",
            "Have questions about your order? Fill out the form below."
        ),
        breadcrumbHome: t("navigation.home", "Home"),
        breadcrumbContact: t("contactPage.title", "Contact us"),
        supportImageAlt: t("contactPage.supportImageAlt", "Support team illustration"),
        successTitle: t("contactPage.successTitle", "Submission Successful!"),
        successSubtitle: t(
            "contactPage.successSubtitle",
            "Thank you for contacting us. We will respond via email within 24 business hours."
        ),
        backHome: t("contactPage.backHome", "Back to Home"),
        success: t("contactPage.success", "Message sent successfully."),
        fileTooLarge: t("contactPage.fileTooLarge", "Each file must be 5MB or less."),
        invalidType: t(
            "contactPage.invalidType",
            "Only JPG, PNG, WEBP, PDF, DOC, or DOCX files are allowed."
        ),
        uploadFailed: t("contactPage.uploadFailed", "Unable to upload files. Please try again."),
        callUs: t("contactPage.info.callUs", "CALL US"),
        emailSupport: t("contactPage.info.emailSupport", "EMAIL SUPPORT"),
        social: t("contactPage.info.social", "SOCIAL"),
        officeAddressTitle: t("contactPage.info.officeAddress", "OUR OFFICE ADDRESS"),
        officeAddressText: t(
            "contactPage.info.officeAddressText",
            "Building No. 199, Mao Tse Toung Blvd, (St.245), Sangkat Toul Svay Prey 2, Khan Boeung Keng Kang, Phnom Penh, Kingdom of Cambodia."
        ),
        fullNameLabel: t("contactPage.form.fullName.label", "Full Name"),
        fullNamePlaceholder: t("contactPage.form.fullName.placeholder", "Full Name"),
        emailLabel: t("contactPage.form.email.label", "Email Address"),
        emailPlaceholder: t("contactPage.form.email.placeholder", "Email address"),
        subjectLabel: t("contactPage.form.subject.label", "Subject"),
        subjectPlaceholder: t("contactPage.form.subject.placeholder", "Select a subject"),
        orderIdLabel: t("contactPage.form.orderId.label", "Order ID (Optional)"),
        orderIdPlaceholder: t("contactPage.form.orderId.placeholder", "Order ID"),
        messageLabel: t("contactPage.form.message.label", "Message"),
        messagePlaceholder: t("contactPage.form.message.placeholder", "Enter your message here..."),
        attachmentLabel: t("contactPage.form.attachment.label", "Attachment"),
        optionalLabel: t("contactPage.form.optional", "(Optional)"),
        uploadingLabel: t("contactPage.form.attachment.uploading", "Uploading..."),
        uploadCta: t("contactPage.form.attachment.uploadCta", "Upload images or documents"),
        attachmentHint: t("contactPage.form.attachment.hint", {
            fallback:
                "JPG, PNG, WEBP, PDF or DOCX up to 5MB ({{count}} image slots left{{documentSuffix}})",
            values: {
                count: imageSlotsLeft,
                documentSuffix: uploadedDocument
                    ? ""
                    : t("contactPage.form.attachment.documentSuffix", ", 1 document slot left"),
            },
        }),
        submitLabel: t("contactPage.form.submit", "Submit"),
        submittingLabel: t("contactPage.form.submitting", "Submitting..."),
    };
    const pageTitle = meta?.title ?? contactTexts.title;
    const pageDescription = meta?.description ?? contactTexts.description;
    const pageImage = meta?.image ?? "https://placehold.co/1200x630?text=Contact+Metmall";

    useEffect(() => {
        setData("locale", language);
    }, [language, setData]);

    const subjectOptions = [
        { label: t("contactPage.form.subjects.orderIssue", "Order issue"), value: "Order issue" },
        {
            label: t("contactPage.form.subjects.paymentIssue", "Payment issue"),
            value: "Payment issue",
        },
        {
            label: t("contactPage.form.subjects.deliveryIssue", "Delivery issue"),
            value: "Delivery issue",
        },
        {
            label: t("contactPage.form.subjects.refundReturn", "Refund / Return"),
            value: "Refund / Return",
        },
        {
            label: t("contactPage.form.subjects.productInformation", "Product information"),
            value: "Product information",
        },
        {
            label: t("contactPage.form.subjects.accountIssue", "Account issue"),
            value: "Account issue",
        },
        { label: t("contactPage.form.subjects.other", "Other"), value: "Other" },
    ];

    const contactInfo = [
        {
            title: contactTexts.callUs,
            icon: phoneIcon,
            content: (
                <a
                    href="tel:+855970907097"
                    className="text-xs sm:text-sm sm:font-medium text-[#1A1A1A] transition hover:text-[#DB1A21]"
                >
                    +855 970907097
                </a>
            ),
        },
        {
            title: contactTexts.emailSupport,
            icon: mailIcon,
            content: (
                <a
                    href="mailto:metmall@gmail.com"
                    className="text-xs sm:text-sm sm:font-medium text-[#1A1A1A] transition hover:text-[#DB1A21]"
                >
                    metmall@gmail.com
                </a>
            ),
        },
        {
            title: contactTexts.social,
            icon: socialIcon,
            content: (
                <div className="mt-2 flex items-center gap-3">
                    {socialLinks.map((social) => (
                        <a
                            key={social.label}
                            href={social.href}
                            className="flex h-[32px] w-[32px] sm:h-[40px] sm:w-[40px] items-center justify-center rounded-full border border-[#DB1A21] text-[#DB1A21]"
                            aria-label={social.label}
                        >
                            <img
                                src={social.icon}
                                alt={social.label}
                                className="h-[14.4px] w-[14.4px] sm:h-4 sm:w-4"
                            />
                        </a>
                    ))}
                </div>
            ),
        },
        {
            title: contactTexts.officeAddressTitle,
            icon: addressIcon,
            content: (
                <p className="text-xs sm:text-sm text-[#1A1A1A]">
                    {contactTexts.officeAddressText}
                </p>
            ),
        },
    ];

    const isSubmitting = processing || isUploading;

    const uploadToMediaService = async (file) => {
        const presignResp = await axios.post("/api/uploads/presign", {
            context: "contact",
            contact_id: uploadContextId,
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
            throw new Error(contactTexts.uploadFailed);
        }

        const confirmResp = await axios.post("/api/uploads/confirm", {
            context: "contact",
            contact_id: uploadContextId,
            path,
        });

        return confirmResp.data;
    };

    const goHome = () => router.visit("/");

    const handleAddAttachments = async (event) => {
        const files = Array.from(event.target.files || []);
        if (!files.length || isUploading) {
            return;
        }

        let availableImageSlots = Math.max(0, MAX_ATTACHMENTS - uploadedImages.length);
        let allowDocument = !uploadedDocument;

        try {
            setUploadError("");
            setIsUploading(true);
            const newImages = [];
            let newDocument = null;

            for (const file of files) {
                if (file.size > MAX_FILE_BYTES) {
                    throw new Error(contactTexts.fileTooLarge);
                }

                if (isImageMime(file.type)) {
                    if (availableImageSlots <= 0) {
                        continue;
                    }

                    const result = await uploadToMediaService(file);
                    newImages.push(normalizeUploadResult(result, file));
                    availableImageSlots -= 1;
                    continue;
                }

                if (isDocumentMime(file.type)) {
                    if (!allowDocument) {
                        continue;
                    }

                    const result = await uploadToMediaService(file);
                    newDocument = normalizeUploadResult(result, file);
                    allowDocument = false;
                    continue;
                }

                throw new Error(contactTexts.invalidType);
            }

            if (newImages.length) {
                const updatedImages = [...uploadedImages, ...newImages].slice(0, MAX_ATTACHMENTS);
                setUploadedImages(updatedImages);
                setData("images", updatedImages.map((item) => item.fileId).filter(Boolean));
                clearErrors("images");
            }

            if (newDocument) {
                setUploadedDocument(newDocument);
                setData("file_id", newDocument.fileId ?? null);
                clearErrors("file_id");
            }
        } catch (error) {
            console.error(error);
            setUploadError(error?.message || contactTexts.uploadFailed);
        } finally {
            setIsUploading(false);
            if (event?.target) {
                event.target.value = "";
            }
        }
    };

    const removeImage = (fileId) => {
        const nextImages = uploadedImages.filter((img) => (img.fileId ?? img.id) !== fileId);
        setUploadedImages(nextImages);
        setData("images", nextImages.map((item) => item.fileId).filter(Boolean));
    };

    const removeDocument = () => {
        setUploadedDocument(null);
        setData("file_id", null);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        post(route("contact.store"), {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setUploadedImages([]);
                setUploadedDocument(null);
                setShowSuccessModal(true);
            },
        });
    };

    return (
        <>
            <Head title={pageTitle}>
                <meta name="description" content={pageDescription} />
                <meta property="og:title" content={pageTitle} />
                <meta property="og:description" content={pageDescription} />
                <meta property="og:type" content="website" />
                <meta property="og:image" content={pageImage} />
            </Head>
            <StorefrontLayout
                title={contactTexts.title}
                breadcrumbs={[
                    { label: contactTexts.breadcrumbHome, href: "/" },
                    { label: contactTexts.breadcrumbContact },
                ]}
            >
                <main className="mx-auto max-w-[1320px] bg-white px-4 pb-12 pt-8 lg:py-14">
                    <div className="flex flex-col sm:flex-row gap-[32px] sm:gap-[100px]">
                        <div className="flex flex-col w-full sm:w-[670px] overflow-hidden">
                            <img
                                src={contactImage}
                                alt={contactTexts.supportImageAlt}
                                className="mx-auto w-[220px] h-[220px] sm:w-[320px] sm:h-[320px] object-contain"
                            />

                            <div className="sm:pl-[80px] flex flex-col gap-[24px] mt-[32px]">
                                {contactInfo.map((item) => (
                                    <div key={item.title} className="flex gap-4">
                                        <div className="w-[36px] h-[36px] min-w-[36px] min-h-[36px] sm:w-[40px] sm:h-[40px] sm:min-w-[40px] sm:min-h-[40px] flex items-center justify-center rounded-full bg-[#FFF1F0]">
                                            <img
                                                src={item.icon}
                                                alt=""
                                                className="h-4 w-4 sm:h-5 sm:w-5"
                                            />
                                        </div>
                                        <div className="flex flex-col gap-[10px]">
                                            <p className="text-sm sm:text-base font-medium uppercase text-[#808080]">
                                                {item.title}
                                            </p>
                                            <div>{item.content}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="w-full sm:w-[550px] rounded-2xl bg-white py-[24px] px-[20px] sm:py-[48px] sm:px-[40px] shadow-[0px_1px_6px_0px_rgba(0,0,0,0.1)]">
                            <h1 className="text-2xl sm:text-4xl font-semibold text-[#DB1A21]">
                                {contactTexts.heading}
                            </h1>
                            <p className="mt-2 text-sm sm:text-base text-black">
                                {contactTexts.subheading}
                            </p>

                            <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
                                <Field
                                    label={contactTexts.fullNameLabel}
                                    required
                                    icon={userIcon}
                                    error={errors.name}
                                >
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder={contactTexts.fullNamePlaceholder}
                                        value={data.name}
                                        onChange={(event) => {
                                            setData("name", event.target.value);
                                            if (errors.name) clearErrors("name");
                                        }}
                                        className={`${inputBaseClasses} pl-12`}
                                    />
                                </Field>

                                <Field
                                    label={contactTexts.emailLabel}
                                    required
                                    icon={emailIcon}
                                    error={errors.email}
                                >
                                    <input
                                        type="text"
                                        name="email"
                                        placeholder={contactTexts.emailPlaceholder}
                                        value={data.email}
                                        onChange={(event) => {
                                            setData("email", event.target.value);
                                            if (errors.email) clearErrors("email");
                                        }}
                                        className={`${inputBaseClasses} pl-12`}
                                    />
                                </Field>

                                <Field
                                    label={contactTexts.subjectLabel}
                                    required
                                    icon={topicIcon}
                                    error={errors.subject}
                                >
                                    <SubjectDropdown
                                        options={subjectOptions}
                                        value={data.subject}
                                        placeholder={contactTexts.subjectPlaceholder}
                                        hasError={Boolean(errors.subject)}
                                        onChange={(nextValue) => {
                                            setData("subject", nextValue);
                                            if (errors.subject) clearErrors("subject");
                                        }}
                                    />
                                </Field>

                                <Field
                                    label={contactTexts.orderIdLabel}
                                    icon={orderIcon}
                                    error={errors.seller_order_number}
                                >
                                    <input
                                        type="text"
                                        name="seller_order_number"
                                        placeholder={contactTexts.orderIdPlaceholder}
                                        value={data.seller_order_number}
                                        onChange={(event) => {
                                            setData("seller_order_number", event.target.value);
                                            if (errors.seller_order_number) {
                                                clearErrors("seller_order_number");
                                            }
                                        }}
                                        className={`${inputBaseClasses} pl-12`}
                                    />
                                </Field>

                                <Field
                                    label={contactTexts.messageLabel}
                                    required
                                    error={errors.message}
                                >
                                    <textarea
                                        name="message"
                                        placeholder={contactTexts.messagePlaceholder}
                                        value={data.message}
                                        onChange={(event) => {
                                            setData("message", event.target.value);
                                            if (errors.message) clearErrors("message");
                                        }}
                                        className={`${inputBaseClasses} min-h-[116px] sm:min-h-[130px] align-top`}
                                    />
                                </Field>

                                <div className="space-y-3">
                                    <div className="flex items-center gap-1 text-[14px] text-[#999999]">
                                        <span>{contactTexts.attachmentLabel}</span>
                                        <span className="text-[#999999]">
                                            {contactTexts.optionalLabel}
                                        </span>
                                    </div>
                                    <input
                                        id="contact-attachment"
                                        type="file"
                                        className="sr-only"
                                        multiple
                                        accept=".jpg,.jpeg,.png,.webp,.pdf,.doc,.docx"
                                        onChange={handleAddAttachments}
                                    />
                                    {uploadedImages.length > 0 || uploadedDocument ? (
                                        <div className="flex flex-wrap gap-3">
                                            {uploadedImages.map((item) => (
                                                <div
                                                    key={item.fileId ?? item.id}
                                                    className="relative h-[96px] w-[96px] rounded-lg border border-[#E6E6E6]"
                                                >
                                                    <img
                                                        src={item.url}
                                                        alt={item.name}
                                                        className="h-full w-full rounded-lg object-cover"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeImage(item.fileId ?? item.id)
                                                        }
                                                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#DB1A21] shadow-sm"
                                                        aria-label="Remove attachment"
                                                    >
                                                        <img
                                                            src={closeWhite}
                                                            alt=""
                                                            className="h-3 w-3"
                                                        />
                                                    </button>
                                                </div>
                                            ))}
                                            {uploadedDocument ? (
                                                <div className="relative flex h-[96px] min-w-[220px] items-center rounded-lg border border-[#E6E6E6] bg-[#FAFAFA] px-3">
                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                        <img
                                                            src={uploadIcon}
                                                            alt=""
                                                            className="h-5 w-5"
                                                        />
                                                        <span className="truncate text-sm text-[#1A1A1A]">
                                                            {uploadedDocument.name}
                                                        </span>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={removeDocument}
                                                        className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#DB1A21] shadow-sm"
                                                        aria-label="Remove document"
                                                    >
                                                        <img
                                                            src={closeWhite}
                                                            alt=""
                                                            className="h-3 w-3"
                                                        />
                                                    </button>
                                                </div>
                                            ) : null}
                                        </div>
                                    ) : null}
                                    <label
                                        htmlFor="contact-attachment"
                                        className="flex cursor-pointer flex-col items-center gap-[10px] rounded-[14px] border border-dashed border-[#CCCCCC] px-4 py-6 text-center"
                                    >
                                        <div className="flex h-[36px] w-[36px] items-center justify-center rounded-full bg-[#FFF1F0]">
                                            <img src={uploadIcon} alt="" className="h-4 w-4" />
                                        </div>
                                        <div className="text-sm text-[#1A1A1A]">
                                            {isUploading
                                                ? contactTexts.uploadingLabel
                                                : contactTexts.uploadCta}
                                        </div>
                                        <p className="text-xs leading-relaxed text-[#666666]">
                                            {contactTexts.attachmentHint}
                                        </p>
                                    </label>
                                    {errors.images ? (
                                        <p className="text-xs text-[#DB1A21]">{errors.images}</p>
                                    ) : null}
                                    {errors.file_id ? (
                                        <p className="text-xs text-[#DB1A21]">{errors.file_id}</p>
                                    ) : null}
                                    {uploadError ? (
                                        <p className="text-xs text-[#DB1A21]">{uploadError}</p>
                                    ) : null}
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full rounded-[28px] bg-[#DB1A21] py-[14px] text-sm font-medium text-white focus:outline-none disabled:opacity-70"
                                    aria-busy={isSubmitting}
                                >
                                    {isSubmitting
                                        ? contactTexts.submittingLabel
                                        : contactTexts.submitLabel}
                                </button>
                            </form>
                        </div>
                    </div>
                </main>
            </StorefrontLayout>

            <Modal
                show={showSuccessModal}
                onClose={() => setShowSuccessModal(false)}
                customMaxWidth="w-full max-w-[360px] sm:max-w-[476px] mx-auto"
                showClose={false}
            >
                <div className="px-6 sm:px-8 py-[30px] text-center rounded-[16px]">
                    <h2 className="text-[16px] font-medium text-gray-900">
                        {contactTexts.successTitle}
                    </h2>
                    <p className="text-sm text-gray-400 mt-[16px]">
                        {contactTexts.successSubtitle}
                    </p>

                    <button
                        type="button"
                        onClick={goHome}
                        className="mx-auto text-sm mt-[20px] flex items-center justify-center gap-2 rounded-full border border-[#DB1A21] px-6 py-[10px] lg:py-[14px] font-medium text-[#DB1A21] transition hover:bg-[#DB1A21] hover:text-white"
                    >
                        <span
                            className="inline-block h-5 w-5 bg-current"
                            style={{
                                ...maskStyles,
                                maskImage: `url(${homeIcon})`,
                                WebkitMaskImage: `url(${homeIcon})`,
                            }}
                            aria-hidden="true"
                        />
                        {contactTexts.backHome}
                    </button>
                </div>
            </Modal>
        </>
    );
}
