import { useEffect, useRef, useState } from 'react';

interface HeaderBarProps {
  onLogout: () => void;
}

export default function HeaderBar({ onLogout }: HeaderBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className="flex h-16 items-center gap-4 border-b border-slate-200 bg-white px-6">
      <form className="relative w-full max-w-md">
        <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="11" cy="11" r="6" strokeWidth="1.6" />
            <path d="m15.5 15.5 3 3" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </span>
        <input
          type="search"
          placeholder="Search products, orders…"
          className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none transition focus:border-brand-400 focus:bg-white focus:ring-2 focus:ring-brand-100"
        />
      </form>

      <button
        className="hidden items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 lg:flex"
        type="button"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <circle cx="12" cy="12" r="9" strokeWidth="1.6" />
          <path d="M12 3v6M12 15v6M3 12h6M15 12h6" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        View storefront
      </button>

      <div className="ml-auto flex items-center gap-3">
        <button className="rounded-full p-2 text-slate-500 transition hover:bg-slate-100" type="button">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" strokeWidth="1.6" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>

        <div className="relative" ref={menuRef}>
          <button
            className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-200"
            type="button"
            onClick={(e) => { e.stopPropagation(); setIsMenuOpen((v) => !v); }}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-500 text-white text-xs font-bold">
              SF
            </span>
            <span className="hidden text-left leading-tight sm:block">
              <span className="block">My Store</span>
              <span className="text-xs font-normal text-slate-500">Seller</span>
            </span>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="m6 9 6 6 6-6" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>

          {isMenuOpen && (
            <div className="absolute right-0 mt-2 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg z-10">
              <button
                className="flex w-full items-center gap-2 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                type="button"
                onClick={onLogout}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M9 6V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-1" strokeWidth="1.6" />
                  <path d="M13 12H4m0 0 3-3m-3 3 3 3" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
