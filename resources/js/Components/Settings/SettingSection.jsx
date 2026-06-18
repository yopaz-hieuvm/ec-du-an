export default function SettingSection({ title, description, children, titleClassName = "" }) {
    return (
        <section className="rounded-[6px] bg-[#FFF5F6]">
            <div className="flex-1 rounded-[6px] overflow-auto bg-white shadow-[0px_1px_6px_0px_#0000001A]">
                <div className={`bg-[#FFF1F0] px-3 py-3.5`}>
                    <p className={`text-sm font-medium text-[#000000] ${titleClassName}`}>
                        {title}
                    </p>
                    {description && (
                        <p className="mt-[6px] text-xs font-normal text-[#999999]">{description}</p>
                    )}
                </div>

                <div className="px-3 py-4">{children}</div>
            </div>
        </section>
    );
}
