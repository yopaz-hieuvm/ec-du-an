import CodIcon from "@/assets/icons/paymen-cod.svg";
import WebPaymentIcon from "@/assets/icons/payment-emoney.png";
import KhqrIcon from "@/assets/icons/payment-khqr.svg";

export const paymentMethodGroups = [
    {
        id: "offline",
        layout: "list",
        titleKey: "checkout.payment.groups.offline",
        defaultTitle: "Offline payment",
    },
    {
        id: "online",
        layout: "list",
        titleKey: "checkout.payment.groups.online",
        defaultTitle: "Online payment",
    },
];

export const paymentMethods = [
    {
        id: "cod",
        group: "offline",
        labelKey: "checkout.payment.methods.cod.label",
        defaultLabel: "Cash on Delivery (COD)",
        descriptionKey: "checkout.payment.methods.cod.description",
        defaultDescription:
            "Please pay money directly to the postman. If you choose cash on delivery method (COD).",
        logo: CodIcon,
    },
    {
        id: "khqr",
        group: "online",
        labelKey: "checkout.payment.methods.khqr.label",
        defaultLabel: "khqr",
        descriptionKey: "checkout.payment.methods.khqr.description",
        defaultDescription: "Scan to pay with any banking app",
        logo: KhqrIcon,
    },
    {
        id: "emoney",
        group: "online",
        labelKey: "checkout.payment.methods.emoney.label",
        defaultLabel: "Web Online Payment",
        defaultDescription: "Redirect to secure payment gateway",
        logo: WebPaymentIcon,
    },
];
