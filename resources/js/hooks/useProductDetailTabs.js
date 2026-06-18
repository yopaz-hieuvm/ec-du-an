import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/Contexts/I18nContext";

export default function useProductDetailTabs(initialTab, includeSpecification = true) {
    const { t } = useI18n();
    const detailTabs = useMemo(() => {
        const tabs = [
            {
                id: "description",
                label: t("detailTabs.description", "Descriptions"),
            },
        ];

        if (includeSpecification) {
            tabs.push({
                id: "specification",
                label: t("detailTabs.specification", "Product specification"),
            });
        }

        tabs.push({
            id: "reviews",
            label: t("detailTabs.reviews", "Customer Feedback"),
        });

        return tabs;
    }, [t, includeSpecification]);

    const defaultTab = initialTab ?? detailTabs[0]?.id;
    const [activeTab, setActiveTab] = useState(defaultTab);

    useEffect(() => {
        const resolvedTab = initialTab ?? detailTabs[0]?.id;
        setActiveTab(resolvedTab);
    }, [initialTab, detailTabs]);

    return {
        detailTabs,
        activeTab,
        setActiveTab,
    };
}
