
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import { ChevronDown } from "lucide-react";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const { data: session, isPending } = authClient.useSession();

    const [menuOpen, setMenuOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const user = session?.user;

    const handleLogout = async () => {
        await authClient.signOut();
        setMenuOpen(false);
        setMobileOpen(false);
        router.push("/");
        router.refresh();
    };

    const isActive = (path: string) => {
        if (path === "/") {
            return pathname === "/";
        }

        return pathname.startsWith(path);
    };

    const desktopLinkClass = (path: string) =>
        `text-sm font-semibold transition-colors ${isActive(path)
            ? "text-[#B42332]"
            : "text-[#292524] hover:text-[#B42332]"
        }`;

    const mobileLinkClass = (path: string) =>
        `rounded-lg p-3 transition-colors ${isActive(path)
            ? "bg-[#FCEDEF] font-semibold text-[#B42332]"
            : "hover:bg-[#FCEDEF]"
        }`;

    return (
        <header className="sticky top-0 z-50 border-b border-[#E7E3DC] bg-[#F8F7F4]/95 backdrop-blur">
            <nav className="section-container flex h-[76px] items-center justify-between">
                <Logo />

                <div className="hidden items-center gap-9 lg:flex">
                    <Link href="/" className={desktopLinkClass("/")}>
                        Home
                    </Link>

                    <Link
                        href="/donation-requests"
                        className={desktopLinkClass("/donation-requests")}
                    >
                        Donation Requests
                    </Link>

                    {user && (
                        <Link
                            href="/funding"
                            className={desktopLinkClass("/funding")}
                        >
                            Funding
                        </Link>
                    )}
                </div>

                <div className="hidden items-center gap-3 lg:flex">
                    {isPending ? (
                        <div className="h-10 w-24 animate-pulse rounded-lg bg-[#E7E3DC]" />
                    ) : user ? (
                        <div className="relative">
                            <button
                                onClick={() => setMenuOpen(!menuOpen)}
                                className="flex items-center gap-2 rounded-full border border-[#E7E3DC] bg-white p-1.5 pr-4"
                            >
                                <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#FCEDEF] font-bold text-[#B42332]">
                                    {user.image ? (
                                        <img
                                            src={user.image}
                                            alt={user.name || "User"}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        user.name?.charAt(0).toUpperCase() || "U"
                                    )}
                                </span>

                                <span className="max-w-[120px] truncate text-sm font-semibold">
                                    {user.name}
                                </span>

                                <ChevronDown className="h-4 w-4 shrink-0 text-[#78716C]" />
                            </button>

                            {menuOpen && (
                                <div className="absolute right-0 top-14 w-48 rounded-xl border border-[#E7E3DC] bg-white p-2 shadow-xl">
                                    <Link
                                        href="/dashboard"
                                        onClick={() => setMenuOpen(false)}
                                        className="block rounded-lg px-4 py-3 text-sm hover:bg-[#FCEDEF]"
                                    >
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/dashboard/profile"
                                        onClick={() => setMenuOpen(false)}
                                        className="block rounded-lg px-4 py-3 text-sm hover:bg-[#FCEDEF]"
                                    >
                                        My Profile
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="w-full rounded-lg px-4 py-3 text-left text-sm text-[#B42332] hover:bg-[#FCEDEF]"
                                    >
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    ) : (
                        <>
                            <Link
                                href="/login"
                                className="rounded-lg px-5 py-3 text-sm font-bold text-[#292524] hover:bg-[#FCEDEF]"
                            >
                                Login
                            </Link>

                            <Link href="/register" className="primary-btn">
                                Join as Donor
                            </Link>
                        </>
                    )}
                </div>

                <button
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E7E3DC] text-2xl lg:hidden"
                    aria-label="Toggle navigation"
                >
                    {mobileOpen ? "×" : "☰"}
                </button>
            </nav>

            {mobileOpen && (
                <div className="border-t border-[#E7E3DC] bg-white p-5 lg:hidden">
                    <div className="flex flex-col gap-1">
                        <Link
                            href="/"
                            onClick={() => setMobileOpen(false)}
                            className={mobileLinkClass("/")}
                        >
                            Home
                        </Link>

                        <Link
                            href="/donation-requests"
                            onClick={() => setMobileOpen(false)}
                            className={mobileLinkClass("/donation-requests")}
                        >
                            Donation Requests
                        </Link>

                        {user ? (
                            <>
                                <Link
                                    href="/funding"
                                    onClick={() => setMobileOpen(false)}
                                    className={mobileLinkClass("/funding")}
                                >
                                    Funding
                                </Link>

                                <Link
                                    href="/dashboard"
                                    onClick={() => setMobileOpen(false)}
                                    className={mobileLinkClass("/dashboard")}
                                >
                                    Dashboard
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="rounded-lg p-3 text-left text-[#B42332] hover:bg-[#FCEDEF]"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    href="/login"
                                    onClick={() => setMobileOpen(false)}
                                    className={mobileLinkClass("/login")}
                                >
                                    Login
                                </Link>

                                <Link
                                    href="/register"
                                    onClick={() => setMobileOpen(false)}
                                    className="primary-btn mt-2"
                                >
                                    Join as Donor
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
