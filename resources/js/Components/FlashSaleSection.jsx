import BestDeal from "./BestDeal";
import FlashSale from "./FlashSale";
import SectionReveal from "./SectionReveal";
import { router } from "@inertiajs/react";

export default function FlashSaleSection({ flashSaleCampaign, products = [] }) {
    if (!flashSaleCampaign) {
        return null;
    }

    const flashProducts = Array.isArray(products) ? products : [];
    if (!flashProducts.length) {
        return null;
    }

    const countdown = Array.isArray(flashSaleCampaign.countdown)
        ? flashSaleCampaign.countdown
        : undefined;
    const rawDeadline = flashSaleCampaign.campaign?.end_at ?? flashSaleCampaign.end_at ?? null;
    const deadline = rawDeadline ? new Date(rawDeadline) : null;
    const flashSaleHref = typeof route === "function" ? route("flash-sale.index") : "/flash-sale";
    const bestDealsHref = typeof route === "function" ? route("best-deals.index") : "/best-deals";

    const handleViewAll = () => {
        if (!flashSaleHref) {
            return;
        }
        router.visit(flashSaleHref);
    };

    return (
        <>
            <BestDeal deadline={deadline} ctaHref={bestDealsHref} />
            <SectionReveal>
                <FlashSale
                    products={flashProducts}
                    countdown={countdown}
                    deadline={deadline}
                    onViewAll={handleViewAll}
                    flashSaleCampaign={flashSaleCampaign}
                />
            </SectionReveal>
        </>
    );
}
