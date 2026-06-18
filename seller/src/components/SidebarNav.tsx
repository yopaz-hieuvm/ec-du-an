import NavIcon, { type IconName } from './icons/NavIcon';

const navItems: { label: string; icon: IconName; active?: boolean }[] = [
  { label: 'My Store', icon: 'store' },
  { label: 'Products', icon: 'products', active: true },
  { label: 'Orders', icon: 'orders' },
  { label: 'Order Returns', icon: 'returns' },
  { label: 'Finance', icon: 'finance' },
  { label: 'Promotions', icon: 'promotions' },
  { label: 'Reviews', icon: 'reviews' },
  { label: 'Settings', icon: 'settings' },
  { label: 'My Account', icon: 'user' },
];

export default function SidebarNav() {
  return (
    <aside className="flex w-64 flex-col border-r border-slate-200 bg-white">
      <div className="flex items-center gap-3 border-b border-slate-200 px-6 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-brand-500 text-white">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 24 24" fill="none">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" fill="currentColor" />
            <path d="M9 22V12h6v10" fill="white" opacity="0.7" />
          </svg>
        </div>
        <div>
          <p className="text-lg font-semibold">Metshop</p>
          <p className="text-xs text-slate-500">Seller Portal</p>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-4 py-4 text-sm font-medium">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.label}>
              <a
                href="#"
                className={[
                  'flex items-center gap-2.5 rounded-xl px-3 py-2.5 transition',
                  item.active
                    ? 'border-l-[3px] border-brand-500 bg-gradient-to-r from-brand-500/10 to-brand-500/5 text-brand-600'
                    : 'text-slate-700 hover:bg-slate-100',
                ]
                  .filter(Boolean)
                  .join(' ')}
              >
                <span className={`inline-flex ${item.active ? 'text-brand-500' : 'text-slate-500'}`}>
                  <NavIcon name={item.icon} />
                </span>
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
