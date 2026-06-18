import homeIcon from "@/assets/icons/home.svg";
import iphone13 from "@/images/orders/iphone13.png";
import airport from "@/images/orders/airport.png";

export const orderSummary = {
    id: "#96498712",
    createdAt: "30 Jul 2025 12:40 PM",
    status: "In Delivery",
    paymentMethod: "Bank transfer",
    paymentStatus: "Success",
    is_received: true,
    subtotal: 356.05,
    discount: 20,
    shipping: 0,
    total: 289,
    paymentGateway: "Banking Transfer",
    paymentNumber: "#99820129",
    paymentStatusDetail: "Completed",
};

export const orderItems = [
    {
        id: "iphone-13-red",
        name: "iPhone 17",
        variant: "Red | 128GB",
        quantity: 1,
        price: 261.3,
        oldPrice: 308.88,
        image: iphone13,
    },
    {
        id: "airpods-max-lilac",
        name: "AirPods Max USB-C port",
        variant: "Light purple",
        quantity: 1,
        price: 270,
        oldPrice: 305.99,
        image: airport,
    },
];

export const buildBreadcrumbItems = (t) => [
    {
        label: (
            <img
                src={homeIcon}
                alt={t?.("navigation.home", "Home") ?? "Home"}
                className="h-6 w-6"
            />
        ),
        href: "/",
    },
    { label: t?.("account.navigation.orders", "Orders") ?? "Orders", href: "/account/orders" },
    {
        label: (
            <p className="text-[#DB1A21]">
                {t?.("orders.details.title", "Order Details") ?? "Order Details"}
            </p>
        ),
        href: null,
    },
];

export const orderActions = [
    { label: "Mark as Received", variant: "done" },
    { label: "Return Product(s)", variant: "outline" },
];
