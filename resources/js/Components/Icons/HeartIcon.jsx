export default function HeartIcon({ className, active = false }) {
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
                d="M10.0585 17C-4.50808 8.94879 5.68872 0.208674 10.0585 5.73538C14.4288 0.208672 24.6256 8.94879 10.0585 17Z"
                stroke="currentColor"
                strokeLinejoin="round"
                fill={active ? color : "none"}
            />
        </svg>
    );
}
