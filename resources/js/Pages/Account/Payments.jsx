import { Head } from "@inertiajs/react";
import AccountLayout from "@/Layouts/AccountLayout";

const wallets = [
    {
        id: 1,
        name: "eMoney Wallet",
        masked: "855 **** 6879",
        isDefault: true,
        type: "Digital wallet",
    },
];

const bankAccounts = [
    {
        id: 1,
        name: "ABA Bank",
        masked: "0003 **** 5678",
        type: "Bank account",
    },
    {
        id: 2,
        name: "BIDC Bank",
        masked: "101 **** 7788",
        type: "Bank account",
    },
];

const Card = ({ name, masked, type, isDefault }) => (
    <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
        <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
                <p className="text-xs uppercase tracking-[0.3em] text-rose-500">{type}</p>
                <h3 className="mt-2 text-lg font-semibold text-gray-900">{name}</h3>
                <p className="mt-2 text-sm text-gray-500">{masked}</p>
            </div>
            <div className="flex items-center gap-2">
                {isDefault && (
                    <span className="rounded-full bg-[#D71E28] px-3 py-1 text-xs font-semibold text-white">
                        Default
                    </span>
                )}
            </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
            <button className="inline-flex items-center gap-2 rounded-full border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 transition hover:border-[#D71E28] hover:text-[#D71E28]">
                <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.12 2.12 0 113 3L7 19l-4 1 1-4L16.5 3.5z" />
                </svg>
                Edit
            </button>
            {!isDefault && (
                <button className="inline-flex items-center gap-2 rounded-full border border-transparent bg-[#FFF5F6] px-4 py-2 text-sm font-semibold text-[#D71E28] transition hover:bg-[#FEECEC]">
                    <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6l-1 14H6L5 6" />
                        <path d="M10 11v6" />
                        <path d="M14 11v6" />
                        <path d="M9 6l1-3h4l1 3" />
                    </svg>
                    Remove
                </button>
            )}
        </div>
    </div>
);

export default function Payments() {
    return (
        <>
            <Head title="Payment Methods" />
            <AccountLayout
                title="Payments"
                subtitle="Securely manage your digital wallets and bank accounts for smoother checkout."
                active="account.payments"
            >
                <section className="space-y-10">
                    <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Digital Wallet
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Use your favorite wallets for instant payments.
                                </p>
                            </div>
                            <button className="inline-flex items-center gap-2 rounded-full bg-[#D71E28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b5151f]">
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 5v14" />
                                    <path d="M5 12h14" />
                                </svg>
                                Add new wallet
                            </button>
                        </div>

                        <div className="mt-6 grid gap-6 md:grid-cols-2">
                            {wallets.map((wallet) => (
                                <Card key={wallet.id} {...wallet} />
                            ))}
                        </div>
                    </div>

                    <div className="rounded-[28px] border border-gray-100 bg-white p-6 shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                            <div>
                                <h2 className="text-lg font-semibold text-gray-900">
                                    Bank Accounts
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Link your bank accounts for direct transfers and refunds.
                                </p>
                            </div>
                            <button className="inline-flex items-center gap-2 rounded-full bg-[#D71E28] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b5151f]">
                                <svg
                                    viewBox="0 0 24 24"
                                    className="h-4 w-4"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.8"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M12 5v14" />
                                    <path d="M5 12h14" />
                                </svg>
                                Add new bank account
                            </button>
                        </div>

                        <div className="mt-6 grid gap-6 md:grid-cols-2">
                            {bankAccounts.map((account) => (
                                <Card key={account.id} {...account} />
                            ))}
                        </div>
                    </div>
                </section>
            </AccountLayout>
        </>
    );
}
