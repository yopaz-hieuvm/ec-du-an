export default function AccountIcon({ className = "", active = false }) {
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
                d="M15.6667 17V15.3333C15.6667 14.4493 15.3155 13.6014 14.6904 12.9763C14.0652 12.3512 13.2174 12 12.3333 12H7.33333C6.44928 12 5.60143 12.3512 4.97631 12.9763C4.35119 13.6014 4 14.4493 4 15.3333V17"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={active ? color : "none"}
            />
            <path
                d="M4 17H15.6667"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
            />

            <path
                d="M9.83333 9.66667C11.6743 9.66667 13.1667 8.17428 13.1667 6.33333C13.1667 4.49238 11.6743 3 9.83333 3C7.99238 3 6.5 4.49238 6.5 6.33333C6.5 8.17428 7.99238 9.66667 9.83333 9.66667Z"
                stroke={color}
                strokeLinecap="round"
                strokeLinejoin="round"
                fill={active ? color : "none"}
            />
        </svg>
    );
}
