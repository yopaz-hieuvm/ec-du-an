import { useEffect, useState } from "react";

export default function useTypingPlaceholder(
    phrases,
    { typingSpeed = 50, deletingSpeed = 50, holdDelay = 2200, startDelay = 300 } = {}
) {
    const [text, setText] = useState("");

    useEffect(() => {
        if (!phrases || phrases.length === 0) {
            setText("");
            return undefined;
        }

        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        let timeoutId;

        const tick = () => {
            const currentPhrase = phrases[phraseIndex] ?? "";
            charIndex = isDeleting
                ? Math.max(charIndex - 1, 0)
                : Math.min(charIndex + 1, currentPhrase.length);

            setText(currentPhrase.slice(0, charIndex));

            let delay = isDeleting ? deletingSpeed : typingSpeed;

            if (!isDeleting && charIndex === currentPhrase.length) {
                delay = holdDelay;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                delay = typingSpeed;
            }

            timeoutId = setTimeout(tick, delay);
        };

        timeoutId = setTimeout(tick, startDelay);

        return () => {
            clearTimeout(timeoutId);
        };
    }, [phrases, deletingSpeed, holdDelay, startDelay, typingSpeed]);

    return text;
}
