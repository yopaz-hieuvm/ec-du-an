import { Link } from "@inertiajs/react";
import Header from "@/Components/Header";
import Footer from "@/Components/Footer";
import homeIcon from "@/assets/icons/home.svg";
import breadCumbIcon from "@/assets/icons/breadcumb.svg";

export default function AuthLayout({
    title,
    subtitle,
    aside,
    backgroundImage,
    breadcrumbs = [],
    children,
}) {
    const showAside = Boolean(aside);
    const containerClasses = [
        "relative mx-auto flex w-full max-w-[1180px] flex-col items-center gap-8 px-4 sm:gap-10 sm:px-6 sm:lg:py-14 lg:mb-[112px]",
    ];

    if (showAside) {
        containerClasses.push("lg:flex-row lg:items-center lg:justify-between");
    } else {
        containerClasses.push("justify-center");
    }

    const breadcrumbLabel = breadcrumbs[breadcrumbs.length - 1]?.label || title || "";
    const hasBreadcrumbs = breadcrumbs.length > 0;

    return (
        <div
            className="flex min-h-screen flex-col bg-gray-100
    bg-cover bg-center bg-no-repeat"
        >
            <Header />

            <main className="relative z-0 flex-1 overflow-hidden">
                {hasBreadcrumbs && (
                    <nav className="mx-auto flex w-full max-w-[1320px] items-center gap-3 px-4 py-[26px] lg:px-6">
                        <Link href="/">
                            <img src={homeIcon} alt="Home" className="h-6 w-6" />
                        </Link>
                        <img src={breadCumbIcon} alt="Breadcrumb" />
                        <span className="text-[16px] font-[500] text-[#DB1A21]">
                            {breadcrumbLabel}
                        </span>
                    </nav>
                )}
                {backgroundImage && (
                    <div
                        className="absolute inset-0 -z-20 bg-cover bg-center bg-no-repeat opacity-40 sm:opacity-60 lg:opacity-80"
                        style={{
                            backgroundImage: `url(${backgroundImage})`,
                            backgroundPosition: "center calc(50% + 180px)",
                        }}
                        aria-hidden="true"
                    />
                )}
                <div className="pointer-events-none absolute inset-0 -z-10">
                    <div className="absolute -top-12 left-1/4 h-64 w-64 rounded-full opacity-60 blur-3xl" />
                    <div className="absolute -bottom-24 right-10 h-72 w-72 rounded-full opacity-40 blur-2xl" />
                    <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=\'160\' height=\'160\' viewBox=\'0 0 160 160\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'%23fcd9d9\' fill-opacity=\'0.4\'%3E%3Cpath d=\'M40 20a4 4 0 118 0 4 4 0 01-8 0zm72 0a4 4 0 118 0 4 4 0 01-8 0zM20 40a4 4 0 118 0 4 4 0 01-8 0zm120 0a4 4 0 118 0 4 4 0 01-8 0zM40 60a4 4 0 118 0 4 4 0 01-8 0zm72 0a4 4 0 118 0 4 4 0 01-8 0zM20 80a4 4 0 118 0 4 4 0 01-8 0zm120 0a4 4 0 118 0 4 4 0 01-8 0zM40 100a4 4 0 118 0 4 4 0 01-8 0zm72 0a4 4 0 118 0 4 4 0 01-8 0zM20 120a4 4 0 118 0 4 4 0 01-8 0zm120 0a4 4 0 118 0 4 4 0 01-8 0zM40 140a4 4 0 118 0 4 4 0 01-8 0zm72 0a4 4 0 118 0 4 4 0 01-8 0z\'/%3E%3C/g%3E%3C/svg%3E')]" />
                </div>

                <div className={containerClasses.join(" ")}>
                    {showAside && (
                        <div className="mx-auto max-w-xl text-center lg:mx-0 lg:max-w-[520px] lg:text-left">
                            {aside}
                        </div>
                    )}

                    <div className="relative mx-auto w-full max-w-[612px]">
                        <div className="absolute -inset-1" />
                        <div className="relative rounded-[8px] bg-white px-5 py-8 shadow-[0_0_56px_0_rgba(0,38,3,0.08)] sm:px-8 sm:py-10 lg:px-[70px] lg:py-[50px]">
                            <div className="mb-6 space-y-2 text-center sm:space-y-4">
                                <h1 className="text-2xl font-semibold tracking-tight text-[#1A1A1A] sm:text-3xl">
                                    {title}
                                </h1>
                                {subtitle && <p className="text-sm text-[#666666]">{subtitle}</p>}
                            </div>

                            {children}
                        </div>
                    </div>
                </div>
            </main>

            <Footer showSectionsOnMobile={true} />
        </div>
    );
}
