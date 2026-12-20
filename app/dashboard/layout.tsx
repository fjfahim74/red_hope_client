
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";

const navigation = {
    donor: [
        { label: "Overview", href: "/dashboard", icon: "⌂" },
        { label: "My Donation Requests", href: "/dashboard/my-donation-requests", icon: "♡" },
        { label: "Create Donation Request", href: "/dashboard/create-donation-request", icon: "+" },
        { label: "My Profile", href: "/dashboard/profile", icon: "◎" },
    ],
    volunteer: [
        { label: "Overview", href: "/dashboard", icon: "⌂" },
        { label: "All Donation Requests", href: "/dashboard/all-donation-requests", icon: "♡" },
        { label: "My Profile", href: "/dashboard/profile", icon: "◎" },
    ],
    admin: [
        { label: "Overview", href: "/dashboard", icon: "⌂" },
        { label: "All Users", href: "/dashboard/all-users", icon: "♙" },
        { label: "All Donation Requests", href: "/dashboard/all-donation-requests", icon: "♡" },
        { label: "My Profile", href: "/dashboard/profile", icon: "◎" },
    ],
};

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const [isOpen, setIsOpen] = useState(false);

    const user = session?.user;
    const role = user?.role ?? "donor";

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Fdashboard");
        }
    }, [isPending, session, router]);

    if (isPending || !session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </div>
        );
    }

    const links = navigation[role as keyof typeof navigation] ?? navigation.donor;

    return (
        <div className="min-h-screen bg-[#F8F7F4] lg:flex">
            {isOpen && (
                <button
                    aria-label="Close sidebar"
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E7E3DC] bg-white transition-transform lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${isOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-20 items-center justify-between border-b border-[#E7E3DC] px-7">
                    <Link href="/" className="font-serif text-2xl font-bold text-[#B42332]">
                        RedHope<span className="text-[#292524]">.</span>
                    </Link>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="text-2xl text-[#727880] lg:hidden"
                    >
                        ×
                    </button>
                </div>

                <div className="border-b border-[#E7E3DC] px-6 py-6">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#9A9690]">
                        Signed in as
                    </p>
                    <p className="mt-2 truncate font-semibold text-[#292524]">
                        {user?.name}
                    </p>
                    <p className="mt-1 text-sm capitalize text-[#727880]">
                        {role}
                    </p>
                </div>

                <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
                    <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-[0.15em] text-[#9A9690]">
                        Workspace
                    </p>

                    {links.map((item) => {
                        const active =
                            pathname === item.href ||
                            (item.href !== "/dashboard" &&
                                pathname.startsWith(item.href + "/"));

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${active
                                        ? "bg-[#FCEDEF] text-[#B42332]"
                                        : "text-[#5B6470] hover:bg-[#F8F7F4] hover:text-[#292524]"
                                    }`}
                            >
                                <span className="flex h-6 w-6 items-center justify-center text-lg">
                                    {item.icon}
                                </span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-[#E7E3DC] p-4">
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-[#5B6470] hover:bg-[#F8F7F4]"
                    >
                        <span>←</span>
                        Back to website
                    </Link>
                </div>
            </aside>

            <div className="min-w-0 flex-1">
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E7E3DC] bg-white/95 px-4 backdrop-blur sm:px-8 lg:hidden">
                    <button
                        onClick={() => setIsOpen(true)}
                        className="text-2xl text-[#292524]"
                        aria-label="Open menu"
                    >
                        ☰
                    </button>
                    <Link href="/" className="font-serif text-xl font-bold text-[#B42332]">
                        RedHope.
                    </Link>
                    <span className="w-6" />
                </header>

                <main className="min-h-[calc(100vh-4rem)]">
                    {children}
                </main>
            </div>
        </div>
    );
}
