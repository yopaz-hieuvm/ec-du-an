import logoCompany from "@/assets/logo-company.png";
import { useI18n } from "@/Contexts/I18nContext";

export default function BottomFooter() {
    const { t } = useI18n();
    const copyright = t("footer.copyright", "Metfone. All Right Reserved. © Copyright 2025");
    return (
        <section className="bg-[#5C0011]">
            <div className="mx-auto flex max-w-[1320px] items-center justify-between gap-4 px-6 lg:px-0 text-sm ">
                <div className="w-full flex items-center justify-between gap-4 border-t border-[#CCCCCC]/50 py-6">
                    <div className="flex items-center gap-2">
                        <img src={logoCompany} alt="Metfone" className="h-[13px] lg:h-8" />
                    </div>
                    <p className="text-white text-[10px] lg:text-sm">{copyright}</p>
                </div>
            </div>
        </section>
    );
}
