const MESSAGE_TYPES = {
    NOTIFICATIONS: "NOTI_COUNT",
    LANGUAGE: "LANG_CHANGED",
    KHQR_DATA: "KHQR_QR_DATA",
};

const runWhenPageLoaded = (callback) => {
    if (typeof window === "undefined") {
        return;
    }

    if (document.readyState === "complete") {
        callback();
        return;
    }

    const onLoad = () => {
        callback();
        window.removeEventListener("load", onLoad);
    };

    window.addEventListener("load", onLoad);
};

const postMessage = (payload) => {
    if (typeof window === "undefined") {
        return;
    }

    const bridge = window.ReactNativeWebView;

    if (bridge && typeof bridge.postMessage === "function") {
        try {
            bridge.postMessage(JSON.stringify(payload));
        } catch (error) {
            // Avoid crashing mobile WebView if the bridge throws
            console.error("WebViewBridgeService: postMessage failed", error);
        }
    }
};

export const notifyApp = ({ unreadCount = 0, language = "en-US" } = {}) => {
    console.log("WebViewBridgeService: notifyApp", { unreadCount, language });

    const count = Number.isFinite(Number(unreadCount)) ? Number(unreadCount) : 0;
    const lang = language || "en-US";

    runWhenPageLoaded(() => {
        postMessage({ type: MESSAGE_TYPES.NOTIFICATIONS, count });
        postMessage({ type: MESSAGE_TYPES.LANGUAGE, lang });
    });
};

export const sendQrDataToApp = ({ qrData } = {}) => {
    if (typeof qrData !== "string" || !qrData.trim()) {
        return;
    }

    console.log("WebViewBridgeService: sendQrDataToApp", { qrData });

    runWhenPageLoaded(() => {
        postMessage({ type: MESSAGE_TYPES.KHQR_DATA, qrData });
    });
};
