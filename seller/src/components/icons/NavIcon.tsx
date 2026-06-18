export type IconName =
  | 'store'
  | 'products'
  | 'orders'
  | 'returns'
  | 'finance'
  | 'promotions'
  | 'reviews'
  | 'settings'
  | 'user';

const paths: Record<IconName, React.ReactNode> = {
  store: (
    <>
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9Z" strokeWidth={1.6} />
      <path d="M9 22V12h6v10" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
  products: (
    <>
      <path d="M12 3L3 8.5l9 5.5 9-5.5L12 3Z" strokeWidth={1.6} />
      <path d="M3 15l9 5 9-5" strokeWidth={1.6} />
      <path d="M3 11l9 5 9-5" strokeWidth={1.6} />
    </>
  ),
  orders: (
    <path d="M4 7h16M4 12h16M4 17h16" strokeWidth={1.6} strokeLinecap="round" />
  ),
  returns: (
    <>
      <path d="M12 21c4.97 0 9-3.582 9-8s-4.03-8-9-8-9 3.582-9 8c0 2.512 1.226 4.77 3.151 6.255L6 19.5l2.148-.951C9.34 18.833 10.647 19 12 19c.7 0 1.383-.072 2.039-.21" strokeWidth={1.6} strokeLinecap="round" />
      <circle cx={12} cy={13} r={3} strokeWidth={1.6} />
    </>
  ),
  finance: (
    <>
      <path d="M3 10h18M5 14h14" strokeWidth={1.6} strokeLinecap="round" />
      <path d="M12 20c3.866 0 7-3.134 7-7S15.866 6 12 6 5 9.134 5 13s3.134 7 7 7Z" strokeWidth={1.6} />
    </>
  ),
  promotions: (
    <>
      <path d="M5 11V5h6v6H5Z" strokeWidth={1.6} />
      <path d="M13 11V9h6v2h-6Z" strokeWidth={1.6} />
      <path d="M5 19v-6h6v6H5Z" strokeWidth={1.6} />
      <path d="M13 19v-4h6v4h-6Z" strokeWidth={1.6} />
    </>
  ),
  reviews: (
    <>
      <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2Z" strokeWidth={1.6} strokeLinejoin="round" />
    </>
  ),
  settings: (
    <>
      <circle cx={12} cy={12} r={3} strokeWidth={1.6} />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" strokeWidth={1.6} />
    </>
  ),
  user: (
    <>
      <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z" strokeWidth={1.6} />
      <path d="M4 22a8 8 0 0 1 16 0" strokeWidth={1.6} strokeLinecap="round" />
    </>
  ),
};

interface NavIconProps {
  name: IconName;
  className?: string;
}

export default function NavIcon({ name, className = 'h-4 w-4' }: NavIconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
    >
      {paths[name]}
    </svg>
  );
}
