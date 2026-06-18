export default function CompareIcon({ className, active = false }) {
    const color = active ? "#DB1A21" : "#B3B3B3";

    return (
        <svg
            width="20"
            height="20"
            viewBox="0 0 20 20"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className={className}
        >
            <path
                d="M14.6667 12.3333V6.88889C14.6667 6.47633 14.5028 6.08067 14.2111 5.78894C13.9193 5.49722 13.5237 5.33333 13.1111 5.33333H10.7778M5.33333 7.66667V13.1111C5.33333 13.5237 5.49722 13.9193 5.78894 14.2111C6.08067 14.5028 6.47633 14.6667 6.88889 14.6667H9.22222"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />
            <circle
                cx="14.6667"
                cy="14.6667"
                r="2.3333"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={active ? color : "none"}
            />
            <circle
                cx="5.3333"
                cy="5.3333"
                r="2.3333"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={active ? color : "none"}
            />
        </svg>
    );
}
