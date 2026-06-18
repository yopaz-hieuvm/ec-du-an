import { Head, Link, usePage } from "@inertiajs/react";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";

const Breadcrumb = ({ items }) => (
    <nav className="py-6 text-sm text-gray-500">
        <ol className="flex flex-wrap items-center gap-2">
            {items.map((item, index) => (
                <li key={item.label} className="flex items-center gap-2">
                    {index !== 0 && (
                        <span aria-hidden="true" className="text-gray-400">
                            /
                        </span>
                    )}
                    {item.href ? (
                        <Link href={item.href} className="transition hover:text-red-600">
                            {item.label}
                        </Link>
                    ) : (
                        <span className="text-gray-700">{item.label}</span>
                    )}
                </li>
            ))}
        </ol>
    </nav>
);

const Illustration = () => (
    <div className="relative mx-auto flex h-72 w-72 items-center justify-center overflow-hidden rounded-[48px] bg-white shadow-[0_32px_86px_rgba(215,30,40,0.16)] ring-1 ring-red-100/60">
        <div className="absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-gradient-to-br from-red-100 via-red-50 to-white blur-2xl" />
        <div className="absolute -bottom-12 left-6 h-28 w-28 rounded-full bg-red-100/70 blur-lg" />
        <div className="absolute -bottom-16 right-2 h-24 w-24 rounded-full bg-amber-100/70 blur-lg" />
        <div className="relative flex flex-col items-center gap-4">
            <span className="rounded-full bg-red-50 px-4 py-1 text-xs font-semibold uppercase tracking-[0.3em] text-red-500">
                Error
            </span>
            <div className="flex items-end gap-2 text-6xl font-black text-gray-900">
                <span className="text-red-500">4</span>
                <span className="flex h-16 w-16 items-center justify-center rounded-[40px] border-4 border-red-100 bg-white text-gray-900 shadow-[0_16px_40px_rgba(215,30,40,0.14)]">
                    0
                </span>
                <span className="text-red-500">4</span>
            </div>
            <p className="max-w-[200px] text-center text-sm font-medium text-gray-500">
                The page you are looking for might have been removed or is temporarily unavailable.
            </p>
        </div>
    </div>
);

export default function NotFound() {
    const { props } = usePage();
    const { auth } = props;

    const breadcrumbs = [{ label: "Home", href: "/" }, { label: "Page not found" }];

    return (
        <>
            <Head>
                <title>Oops! Page not found</title>
                <meta
                    name="description"
                    content="Oops! We can't seem to find the page you are looking for. Return to the homepage or explore our latest collections."
                />
            </Head>

            <div className="flex min-h-screen flex-col bg-white">
                <Header user={auth?.user} />

                <main className="relative flex-1 overflow-hidden bg-[#fff9f8]">
                    <div className="absolute -top-36 left-[5%] hidden h-64 w-64 rounded-full bg-red-100 blur-3xl lg:block" />
                    <div className="absolute -bottom-48 right-0 hidden h-80 w-80 rounded-full bg-red-200/60 blur-3xl lg:block" />

                    <div className="relative mx-auto flex w-full max-w-[1320px] flex-1 flex-col px-6 pb-24 pt-10">
                        <Breadcrumb items={breadcrumbs} />

                        <div className="relative grid flex-1 gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                            <div className="max-w-xl space-y-6 text-center lg:text-left">
                                <span className="inline-flex items-center rounded-full bg-white/80 px-5 py-2 text-sm font-semibold uppercase tracking-[0.2em] text-red-500 shadow-[0_12px_24px_rgba(215,30,40,0.14)] ring-1 ring-red-100">
                                    Metmall says hello!
                                </span>

                                <h1 className="text-4xl font-bold text-gray-900 sm:text-5xl">
                                    Oops! Page not found
                                </h1>
                                <p className="text-base leading-relaxed text-gray-600 sm:text-lg">
                                    Whoops, this is embarrassing. Looks like the page you were
                                    searching for doesn’t exist. Let’s get you back to shopping our
                                    latest deals and favourite categories.
                                </p>

                                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-start sm:gap-6">
                                    <Link
                                        href="/"
                                        className="inline-flex items-center justify-center rounded-full bg-red-600 px-8 py-3 text-base font-semibold text-white shadow-[0_20px_45px_rgba(215,30,40,0.22)] transition hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                                    >
                                        Back to Home
                                    </Link>
                                    <Link
                                        href="/products"
                                        className="inline-flex items-center justify-center rounded-full border border-transparent bg-white px-8 py-3 text-base font-semibold text-red-600 shadow-[0_18px_42px_rgba(215,30,40,0.14)] transition hover:border-red-200 hover:bg-red-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-200"
                                    >
                                        Browse Products
                                    </Link>
                                </div>
                            </div>

                            <Illustration />
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
}
