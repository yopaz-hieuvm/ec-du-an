import axios from "axios";
window.axios = axios;

window.axios.defaults.headers.common["X-Requested-With"] = "XMLHttpRequest";

const getCsrfToken = () =>
    document.head?.querySelector('meta[name="csrf-token"]')?.getAttribute("content");

const setCsrfToken = (token) => {
    if (!token) {
        return;
    }

    let meta = document.head?.querySelector('meta[name="csrf-token"]');

    if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute("name", "csrf-token");
        document.head?.appendChild(meta);
    }

    meta.setAttribute("content", token);
};

export const syncAxiosCsrfToken = () => {
    const token = getCsrfToken();

    if (token) {
        window.axios.defaults.headers.common["X-CSRF-TOKEN"] = token;
    }
};

export const refreshCsrfToken = async () => {
    const response = await window.axios.get("/csrf-token");
    const token = response?.data?.csrf_token;

    if (token) {
        setCsrfToken(token);
        syncAxiosCsrfToken();
    }

    return token;
};

syncAxiosCsrfToken();

window.axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;

        if (status === 419) {
            window.location.reload();
        }

        return Promise.reject(error);
    }
);
