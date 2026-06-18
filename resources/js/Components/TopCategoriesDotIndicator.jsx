export default function TopCategoriesDotIndicator({ total, current, onDotClick }) {
    return (
        <div className="mt-3 flex items-center justify-center gap-[5px] xl:hidden">
            {Array.from({ length: total }).map((_, index) => {
                const active = index === current;
                return (
                    <button
                        key={index}
                        onClick={() => onDotClick(index)}
                        className={`
                            transition-all duration-300
                            ${active ? "w-3 h-[6px] bg-[#DB1A21] rounded-full" : "w-[6px] h-[6px] bg-[#FFCCC7] rounded-full"}
                        `}
                    />
                );
            })}
        </div>
    );
}
