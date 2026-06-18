import GoogleSVG from "@/assets/icons/google-social.svg";
import FacebookSVG from "@/assets/icons/facebook-social.svg";
import TwitterSVG from "@/assets/icons/twitter-social.svg";
import AppleSVG from "@/assets/icons/apple-social.svg";
import { useI18n } from "@/Contexts/I18nContext";

const ICONS = {
    google: GoogleSVG,
    facebook: FacebookSVG,
    twitter: TwitterSVG,
    apple: AppleSVG,
};

const SocialIcon = ({ provider }) => {
    const source = ICONS[provider];

    if (source) {
        return (
            <img
                src={source}
                alt=""
                className="h-10 w-10 sm:h-[44px] sm:w-[44px]"
                aria-hidden="true"
            />
        );
    }

    return (
        <svg viewBox="0 0 24 24" className="h-10 w-10 sm:h-[44px] sm:w-[44px]" aria-hidden="true">
            <path
                d="M19 2.3l-5.5 6.9 3.4 4.3-3.4 4-3-4-5.5 7.1 5.5-6.9-3.4-4.3 3.4-4 3 4z"
                fill="#0F1419"
            />
        </svg>
    );
};

export default function SocialButton({ provider, label }) {
    const { t } = useI18n();
    const ariaLabel = t("auth.continueWithProvider", {
        fallback: `Continue with ${label}`,
        values: { provider: label },
    });

    return (
        <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition hover:scale-105 focus:outline-none focus:ring-2 focus:ring-offset-2 sm:h-11 sm:w-11"
            aria-label={ariaLabel}
        >
            <SocialIcon provider={provider} />
            <span className="sr-only">{label}</span>
        </button>
    );
}
