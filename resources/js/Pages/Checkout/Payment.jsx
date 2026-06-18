import { Link } from "@inertiajs/react";
import AuthInputField from "@/Pages/Auth/components/AuthInputField";
import StorefrontLayout from "@/Layouts/StorefrontLayout";

const savedAddresses = [
    {
        id: "address-1",
        label: "No. 27, Street 294, Boeung Keng Kang I, Chamkarmon, Phnom Penh, Cambodia",
        contact: "Maddylyn Gerlach",
        phone: "+855 92 444 643",
        email: "maddy.gerlach@gmail.com",
        isDefault: true,
    },
    {
        id: "address-2",
        label: "No. 22, Street 307, Phnom Penh, Cambodia",
        contact: "Maddylyn Gerlach",
        phone: "+855 92 444 643",
        email: "maddy.gerlach@gmail.com",
        isDefault: false,
    },
];

const paymentMethods = [
    {
        id: "cod",
        label: "Cash on Delivery (COD)",
        description:
            "Please pay money directly to the postman. If you choose cash on delivery method (COD).",
    },
    { id: "aba", label: "ABA Bank" },
    { id: "emoney", label: "eMoney" },
    { id: "acleda", label: "Acleda" },
    { id: "wing", label: "Wing Bank" },
];

const orderSummary = [
    {
        vendor: "Apple Futurestore",
        rating: "4.5 (642 reviews)",
        items: [
            {
                id: "iphone-13",
                name: "iPhone 17",
                image: "https://placehold.co/600x600?text=Placeholder",
                price: 61.28,
                quantity: 1,
            },
        ],
    },
    {
        vendor: "VinaTech",
        rating: "4.5 (922 reviews)",
        items: [
            {
                id: "airpods-pro",
                name: "AirPods Pro 2 USB-C",
                image: "https://placehold.co/600x600?text=Placeholder",
                price: 177.76,
                quantity: 1,
            },
        ],
    },
];

const couponList = [
    {
        id: "discount10",
        label: "Discount 10% for all orders",
        code: "OMAY5OG9WPXZ",
        valid: false,
    },
    {
        id: "freeship",
        label: "Free shipping for orders when shipping fee less than or equal $30.00",
        code: "OMAY5OG9WPXZ",
        valid: true,
    },
];

const formatCurrency = (value) => String(value ?? "");

export default function CheckoutPayment() {
    const subtotal = 233.04;
    const total = subtotal;
    const breadcrumbLabel = "Payment";

    return (
        <>
            <StorefrontLayout
                title="Payment"
                wrapperClassName="bg-[#FDF2F2] text-dark"
                hideBreadcrumbs
                breadcrumbs={[{ label: "Home", href: "/" }, { label: breadcrumbLabel }]}
            >
                <main className="mx-auto flex w-full max-w-[1320px] flex-col gap-8 px-4 pb-20 bg-white pt-10 lg:flex-row lg:items-start lg:gap-10 lg:px-6">
                    <section className="flex-1 space-y-6">
                        <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-lg font-semibold text-dark">
                                Shipping Information
                            </h2>
                            <p className="mt-2 text-sm text-[#5A5A5A]">
                                Select available addresses:
                            </p>
                            <select className="mt-4 w-full rounded-full border border-gray-200 bg-[#FDF2F2] px-5 py-3 text-sm text-dark focus:border-[#D71E28] focus:outline-none focus:ring-1 focus:ring-[#FECACA]">
                                {savedAddresses.map((address) => (
                                    <option key={address.id} value={address.id}>
                                        {address.label}
                                    </option>
                                ))}
                            </select>

                            <div className="mt-6 space-y-4">
                                {savedAddresses.map((address) => (
                                    <label
                                        key={address.id}
                                        className={`flex flex-col gap-3 rounded-2xl border px-5 py-4 text-sm shadow-sm transition ${
                                            address.isDefault
                                                ? "border-[#D71E28] bg-[#FFF5F5]"
                                                : "border-gray-200 bg-white hover:border-[#D71E28]"
                                        }`}
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <span className="flex items-center gap-3 text-sm font-semibold text-dark">
                                                <input
                                                    type="radio"
                                                    name="address"
                                                    defaultChecked={address.isDefault}
                                                    className="h-5 w-5 border-[#D71E28] text-[#D71E28] focus:ring-[#D71E28]"
                                                />
                                                {address.contact}
                                            </span>
                                            {address.isDefault && (
                                                <span className="rounded-full bg-[#FFE1E1] px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.3em] text-[#D71E28]">
                                                    Default
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-sm text-[#5A5A5A]">{address.label}</p>
                                        <div className="flex flex-wrap gap-3 text-xs text-[#808080]">
                                            <span>
                                                <span className="font-medium text-dark">
                                                    Phone:
                                                </span>{" "}
                                                {address.phone}
                                            </span>
                                            <span>
                                                <span className="font-medium text-dark">
                                                    Email:
                                                </span>{" "}
                                                {address.email}
                                            </span>
                                        </div>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-lg font-semibold text-dark">Payment Method</h2>
                            <div className="mt-4 space-y-4">
                                {paymentMethods.map((method) => (
                                    <label
                                        key={method.id}
                                        className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-[#FFF9F9] px-5 py-4 text-sm text-dark transition hover:border-[#D71E28]"
                                    >
                                        <input
                                            type="radio"
                                            name="payment"
                                            defaultChecked={method.id === "aba"}
                                            className="h-5 w-5 border-[#D71E28] text-[#D71E28] focus:ring-[#D71E28]"
                                        />
                                        <span>
                                            <span className="font-semibold">{method.label}</span>
                                            {method.description && (
                                                <p className="mt-1 text-xs text-[#808080]">
                                                    {method.description}
                                                </p>
                                            )}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>

                        <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.25)]">
                            <h2 className="text-lg font-semibold text-dark">Additional Info</h2>
                            <div className="mt-4 space-y-4">
                                <label className="flex flex-col gap-2 text-sm text-dark">
                                    Order notes (optional)
                                    <textarea
                                        rows={4}
                                        placeholder="Notes about your order, e.g. special notes for delivery"
                                        className="rounded-2xl border border-gray-200 bg-[#FDF2F2] px-5 py-3 text-sm text-dark placeholder:text-[#B3B3B3] focus:border-[#D71E28] focus:outline-none focus:ring-1 focus:ring-[#FECACA]"
                                    />
                                </label>

                                <label className="flex items-start gap-3 rounded-2xl bg-[#FFF9F9] px-5 py-4 text-sm text-dark">
                                    <input
                                        type="checkbox"
                                        className="mt-1 h-5 w-5 rounded border-[#E6E6E6] text-[#D71E28] focus:ring-[#D71E28]"
                                    />
                                    Requires company invoice (Please fill in your company
                                    information to receive the invoice?)
                                </label>

                                <p className="rounded-2xl bg-[#FFF5F5] px-5 py-4 text-xs text-[#5A5A5A]">
                                    By placing an order, you agree to our Terms of Service and
                                    acknowledge that you have read our Privacy Policy. Your payment
                                    will be processed securely according to our payment
                                    provider&apos;s privacy policy.
                                </p>
                            </div>
                        </div>
                    </section>

                    <aside className="w-full max-w-sm space-y-6">
                        <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-[0_25px_60px_-40px_rgba(15,23,42,0.25)]">
                            <h3 className="text-lg font-semibold text-dark">Order Summary</h3>
                            <div className="mt-4 space-y-5">
                                {orderSummary.map((group) => (
                                    <div
                                        key={group.vendor}
                                        className="rounded-2xl border border-[#E7E9FF] bg-[#F4F6FF] px-4 py-3"
                                    >
                                        <div className="flex items-center justify-between gap-3 text-sm">
                                            <span className="font-semibold text-dark">
                                                {group.vendor}
                                            </span>
                                            <span className="text-xs text-[#5A5A5A]">
                                                {group.rating}
                                            </span>
                                        </div>
                                        <div className="mt-3 space-y-3">
                                            {group.items.map((item) => (
                                                <div
                                                    key={item.id}
                                                    className="flex items-center gap-3 text-sm"
                                                >
                                                    <div className="h-12 w-12 overflow-hidden rounded-xl bg-white">
                                                        <img
                                                            src={item.image}
                                                            alt={item.name}
                                                            className="h-full w-full object-cover"
                                                        />
                                                    </div>
                                                    <div className="flex-1">
                                                        <p className="truncate text-sm font-semibold text-dark">
                                                            {item.name}
                                                        </p>
                                                        <p className="text-xs text-[#5A5A5A]">
                                                            Qty: {item.quantity}
                                                        </p>
                                                    </div>
                                                    <span className="text-sm font-semibold text-dark">
                                                        {formatCurrency(item.price)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6 space-y-3 text-sm text-[#5A5A5A]">
                                <div className="flex items-center justify-between">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-dark">
                                        {formatCurrency(subtotal)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span>Shipping fee</span>
                                    <span className="font-semibold text-dark">
                                        {formatCurrency(0)}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between border-t border-dashed border-gray-200 pt-3 text-base font-semibold text-dark">
                                    <span>Total</span>
                                    <span>{formatCurrency(total)}</span>
                                </div>
                            </div>

                            <div className="mt-6 space-y-3 rounded-2xl border border-[#FECACA] bg-[#FFF5F5] p-4">
                                {/* <div className="flex items-center justify-between text-sm font-semibold text-dark">
                                    <span>Coupon Codes (2)</span>
                                    <button
                                        type="button"
                                        className="text-xs font-semibold text-[#D71E28] transition hover:text-[#b5151f]"
                                    >
                                        Clear
                                    </button>
                                </div> */}
                                <div className="space-y-4">
                                    {couponList.map((coupon) => (
                                        <div
                                            key={coupon.id}
                                            className={`rounded-xl border px-3 py-3 ${coupon.valid ? "border-[#FECACA] bg-white" : "border-[#FECACA] bg-[#FFECEC]"}`}
                                        >
                                            <p className="text-sm font-semibold text-dark">
                                                {coupon.label}
                                            </p>
                                            <div className="mt-2 flex items-center gap-3">
                                                <span className="rounded-full bg-[#FFF5F5] px-3 py-1 text-xs font-semibold text-[#D71E28]">
                                                    {coupon.code}
                                                </span>
                                                <button
                                                    type="button"
                                                    className="text-sm font-semibold text-[#D71E28] transition hover:text-[#b5151f]"
                                                >
                                                    Apply
                                                </button>
                                            </div>
                                            {!coupon.valid && (
                                                <p className="mt-2 text-xs text-[#D71E28]">
                                                    This coupon is invalid or expired!
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>

                                <button
                                    type="button"
                                    className="text-xs font-semibold text-[#D71E28] transition hover:text-[#b5151f]"
                                >
                                    You have a coupon code?
                                </button>
                                <div className="flex gap-2">
                                    <AuthInputField
                                        id="coupon"
                                        label=""
                                        placeholder="OMAY5OG9WPXZ"
                                        value=""
                                        onChange={() => {}}
                                        error={null}
                                        icon="mail"
                                    />
                                    <button
                                        type="button"
                                        className="rounded-full bg-[#D71E28] px-4 py-3 text-xs font-semibold text-white transition hover:bg-[#b5151f]"
                                    >
                                        Apply
                                    </button>
                                </div>
                            </div>

                            <Link
                                href={route("checkout.status")}
                                className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-[#D71E28] px-6 py-3 text-base font-semibold text-white transition hover:bg-[#b5151f]"
                            >
                                Pay Now
                            </Link>
                        </div>
                    </aside>
                </main>
            </StorefrontLayout>
        </>
    );
}
