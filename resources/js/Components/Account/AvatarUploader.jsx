import { useRef } from "react";
import userImage from "@/assets/icons/user-default.svg";
import cameraRed from "@/assets/icons/camera-red.svg";

export default function AvatarUploader({ src, size = 96, onChange }) {
    const inputRef = useRef(null);

    const handleClick = () => {
        inputRef.current?.click();
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (file && onChange) {
            onChange(file);
        }
    };

    return (
        <div className="relative" style={{ width: size, height: size }}>
            <img
                src={src || userImage}
                alt="Avatar"
                className="h-full w-full rounded-full object-cover border border-gray-200"
            />

            <button
                type="button"
                onClick={handleClick}
                className="absolute bottom-0 right-0 flex h-8 w-8 items-center justify-center border border-[#DB1A21] rounded-full bg-white transition hover:bg-gray-100"
            >
                <img src={cameraRed} alt="Change Avatar" className="h-4 w-4" />
            </button>

            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
            />
        </div>
    );
}
