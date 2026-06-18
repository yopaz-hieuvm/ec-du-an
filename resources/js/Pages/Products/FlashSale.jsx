import { useCallback, useEffect, useState } from "react";
import { router } from "@inertiajs/react";
import StorefrontLayout from "@/Layouts/StorefrontLayout";
import CatalogMeta from "./Catalog/CatalogMeta";
import FlashSaleBanner from "@/assets/images/banner-flash-sale.png";
import { useI18n } from "@/Contexts/I18nContext";
import FlashSaleCountdown from "@/Components/FlashSaleCountdown";
import titleFlashSale from "@/assets/icons/Title-FS.svg";
import ProductsGrid from "./Catalog/ProductsGrid";
import Modal from "@/Components/Modal";
import homeIcon from "@/assets/icons/home.svg";

const maskStyles = {
    maskRepeat: "no-repeat",
    WebkitMaskRepeat: "no-repeat",
    maskPosition: "center",
    WebkitMaskPosition: "center",
    maskSize: "contain",
    WebkitMaskSize: "contain",
};

export default function FlashSalePage({ auth, products, flashSaleCampaign, meta }) {
    const { t } = useI18n();
    const pageTitle = meta?.title;
    const breadcrumbLabel = pageTitle ?? "Flash Sale";
    const pageDescription =
        meta?.description ??
        t(
            "flashSalePage.description",
            "Shop every limited-time flash deal before the counter hits zero."
        );
    const pageImage = meta?.image ?? "https://placehold.co/600x600?text=Flash+Sale";

    const deadlineSource = flashSaleCampaign?.campaign?.end_at ?? flashSaleCampaign?.end_at;
    const deadline = deadlineSource ? new Date(deadlineSource) : null;
    const countdown = Array.isArray(flashSaleCampaign?.countdown)
        ? flashSaleCampaign.countdown
        : undefined;
    const [showExpiredModal, setShowExpiredModal] = useState(false);
    const [redirectSeconds, setRedirectSeconds] = useState(5);

    const handleCountdownComplete = useCallback(() => {
        setShowExpiredModal(true);
    }, []);

    const goHome = useCallback(() => {
        router.visit("/");
    }, []);

    useEffect(() => {
        if (!showExpiredModal) return undefined;

        setRedirectSeconds(5);

        const interval = setInterval(() => {
            setRedirectSeconds((prev) => {
                if (prev <= 1) {
                    clearInterval(interval);
                    goHome();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(interval);
    }, [showExpiredModal, goHome]);

    const endedTitle = t("flashSale.modal.title", "The flash sale has ended.");
    const endedSubtitle = t("flashSale.modal.subtitle", "Thank you for joining us!");
    const backHomeLabel = t("flashSale.modal.backHome", "Back to Home");
    const closingLabel = t("flashSale.modal.closing", {
        fallback: "Closing in {{seconds}} seconds...",
        values: { seconds: redirectSeconds },
    });

    return (
        <>
            <CatalogMeta title={pageTitle} description={pageDescription} image={pageImage} />

            <StorefrontLayout
                headerProps={{ user: auth?.user }}
                hideBreadcrumbs
                breadcrumbs={[
                    { label: t("breadcrumbs.home", "Home"), href: "/" },
                    { label: breadcrumbLabel },
                ]}
            >
                <img src={FlashSaleBanner} className="w-full" />
                <main className="mx-auto max-w-[1320px] space-y-10 py-10 px-4">
                    <section className="text-center space-y-4">
                        <div className="flex flex-col items-center gap-4">
                            <img
                                src={titleFlashSale}
                                alt="Flash Sale"
                                className="h-[40px] w-auto sm:h-[60px]"
                            />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center justify-center gap-3 text-gray-900">
                            <span className="text-sm font-medium text-gray-600">
                                {t("flashSale.endingIn", "Ending in")}
                            </span>
                            <FlashSaleCountdown
                                countdown={countdown}
                                deadline={deadline}
                                onComplete={handleCountdownComplete}
                            />
                        </div>
                    </section>

                    <div className="flex flex-col gap-8">
                        <ProductsGrid products={products} showPagination={false} />
                    </div>
                </main>
            </StorefrontLayout>

            <Modal
                show={showExpiredModal}
                closeable={false}
                customMaxWidth="w-full max-w-[360px] sm:max-w-[476px] mx-auto"
            >
                <div className="px-6 sm:px-8 py-[30px] text-center rounded-[16px]">
                    <h2 className="text-[16px] font-medium text-gray-900">{endedTitle}</h2>
                    <p className="text-sm text-gray-400 mt-[16px]">{endedSubtitle}</p>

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
                        {backHomeLabel}
                    </button>

                    <p className="text-xs text-gray-400 mt-[12px]">{closingLabel}</p>
                </div>
            </Modal>
        </>
    );
}
