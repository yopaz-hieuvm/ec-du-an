export default function InfiniteScrollIndicator() {
    return (
        <div className="flex justify-center" aria-live="polite">
            <div className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 shadow-sm">
                <div className="relative flex h-12 w-12 items-center justify-center" role="status">
                    <span
                        className="absolute inset-0 rounded-full border-[3px] border-[#A8071A]/25"
                        aria-hidden="true"
                    />
                    <span
                        className="absolute inset-0 rounded-full border-[3px] border-transparent border-r-[#A8071A] border-t-[#A8071A] animate-spin"
                        aria-hidden="true"
                    />
                </div>
            </div>
        </div>
    );
}
