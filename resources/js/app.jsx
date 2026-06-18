import "../css/app.css";

import { createInertiaApp, router } from "@inertiajs/react";
import { resolvePageComponent } from "laravel-vite-plugin/inertia-helpers";
import { createRoot } from "react-dom/client";
import { I18nProvider } from "@/Contexts/I18nContext";
import { initializeI18n } from "@/i18n";
import { CartModalProvider } from "@/Contexts/CartModalContext";
import { WishlistModalProvider } from "@/Contexts/WishlistModalContext";
import { CompareProvider } from "@/Contexts/CompareContext";
import { authStore } from "@/stores/authStore";
import { cartStore } from "@/stores/cartStore";
import { compareStore } from "@/stores/compareStore";
import NewsletterModal from "@/Components/NewsletterModal";
import ToastContainer from "@/Components/ui/ToastContainer";
import { notifyApp } from "@/services/webViewBridgeService";

const resolvedAppName = import.meta.env.VITE_APP_NAME || "Metmall";
const appName =
    resolvedAppName && String(resolvedAppName).trim().toLowerCase() !== "laravel"
        ? resolvedAppName
        : "Metmall";

createInertiaApp({
    title: (title) => {
        const trimmedTitle = String(title ?? "").trim();
        const normalizedTitle = trimmedTitle.toLowerCase();
        const normalizedAppName = appName.toLowerCase();

        if (!trimmedTitle) {
            return appName;
        }

        if (normalizedTitle.includes(normalizedAppName)) {
            return trimmedTitle;
        }

        return `${trimmedTitle} - ${appName}`;
    },
    resolve: (name) =>
        resolvePageComponent(`./Pages/${name}.jsx`, import.meta.glob("./Pages/**/*.jsx")),
    setup({ el, App, props }) {
        const root = createRoot(el);
        const initialLocale =
            props?.initialPage?.props?.locale ?? props?.initialPage?.props?.app?.locale;
        const supportedLocales =
            props?.initialPage?.props?.app?.supportedLocales ??
            props?.initialPage?.props?.supportedLocales;
        const initialTranslations = props?.initialPage?.props?.translations ?? {};
        const initialWishlist = props?.initialPage?.props?.wishlist;
        const initialCompare = props?.initialPage?.props?.compare;
        const initialAuthUser = props?.initialPage?.props?.auth?.user ?? null;

        authStore.actions.setUser(initialAuthUser);
        const initialAuthId = initialAuthUser?.id ?? null;
        let lastAuthId = initialAuthId;

        let lastBridgePayload = { language: undefined, unreadCount: undefined };
        const notifyIfChanged = (pageProps) => {
            if (!pageProps) return;
            const payload = {
                language: pageProps?.app?.locale,
                unreadCount: pageProps?.notificationsCount ?? 0,
            };

            if (
                lastBridgePayload.language === payload.language &&
                lastBridgePayload.unreadCount === payload.unreadCount
            ) {
                return;
            }

            lastBridgePayload = payload;
            notifyApp(payload);
        };

        notifyIfChanged(props?.initialPage?.props);

        initializeI18n({
            locale: initialLocale,
            supportedLocales,
            translations: initialTranslations,
        });

        if (typeof window !== "undefined" && !window.__globalInertiaListenersRegistered) {
            router.on("navigate", (event) => {
                const nextUser = event.detail?.page?.props?.auth?.user ?? null;
                const nextAuthId = nextUser?.id ?? null;
                authStore.actions.setUser(nextUser);
                if (nextAuthId !== lastAuthId) {
                    lastAuthId = nextAuthId;
                    cartStore.actions.hydrate({ force: true }).catch(() => {});
                    compareStore.actions.reset();
                    compareStore.actions.hydrate().catch(() => {});
                }
                notifyIfChanged(event.detail?.page?.props);
            });
            window.__globalInertiaListenersRegistered = true;
        }

        root.render(
            <I18nProvider
                initialLanguage={initialLocale}
                supportedLocales={supportedLocales}
                translations={initialTranslations}
            >
                <CompareProvider initialCompare={initialCompare}>
                    <WishlistModalProvider initialWishlist={initialWishlist}>
                        <CartModalProvider>
                            <>
                                <App {...props} />
                                <NewsletterModal />
                                <ToastContainer />
                            </>
                        </CartModalProvider>
                    </WishlistModalProvider>
                </CompareProvider>
            </I18nProvider>
        );
    },
    progress: {
        color: "#4B5563",
    },
});
