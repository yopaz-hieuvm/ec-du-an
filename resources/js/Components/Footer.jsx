import BackToTopButton from "./BackToTopButton";
import BottomFooter from "./Footer/BottomFooter";
import MainFooter from "./Footer/MainFooter";
import Newsletter from "./Newsletter";

export default function Footer({
    showSectionsOnMobile = true,
    newsletterClassName = "",
    showMobileFooterNav = false,
    footerClassName = "",
}) {
    const isReactNativeWebView =
        typeof window !== "undefined" && Boolean(window.ReactNativeWebView);
    const shouldShowSections = showSectionsOnMobile && !isReactNativeWebView;
    const sectionClassName = shouldShowSections ? "" : "hidden lg:block";
    const footerClass = shouldShowSections ? footerClassName : "";

    return (
        <footer className={`relative bg-white ${footerClass}`}>
            <Newsletter className={newsletterClassName} />

            <div
                className={`${sectionClassName} ${showMobileFooterNav ? "pb-[70px] lg:pb-0" : ""}`}
            >
                <MainFooter />
                <BottomFooter />
            </div>

            <BackToTopButton />
        </footer>
    );
}
