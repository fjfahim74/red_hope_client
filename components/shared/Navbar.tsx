
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";
import { ChevronDown, Menu, X, LogOut, UserCircle, LayoutDashboard } from "lucide-react";

export default function Navbar() {
    const router = useRouter();
    const pathname = usePathname();

    const { data: session, isPending } = authClient.useSession();

    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const profileRef = useRef<HTMLDivElement>(null);

    const user = session?.user;

    // Close profile dropdown when clicking outside
    useEffect(() => {
        if (!profileOpen) return;

        const handleOutsideClick = (event: PointerEvent) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target as Node)
            ) {
                setProfileOpen(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
        };
    }, [profileOpen]);

    // Close menus when navigating to another page
    useEffect(() => {
        setProfileOpen(false);
        setMobileOpen(false);
    }, [pathname]);

    // Close menus with Escape and prevent background scrolling
    useEffect(() => {
        if (!mobileOpen) return;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setMobileOpen(false);
            }
        };

        document.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleEscape);
        };
    }, [mobileOpen]);

    const handleLogout = async () => {
        await authClient.signOut();

        setProfileOpen(false);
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
        `flex items-center gap-3 rounded-xl p-3 transition-colors ${isActive(path)
            ? "bg-[#FCEDEF] font-semibold text-[#B42332]"
            : "text-[#292524] hover:bg-[#FCEDEF]"
        }`;

    const closeMobileMenu = () => setMobileOpen(false);

    return (
        <header className="sticky top-0 z-50 border-b border-[#E7E3DC] bg-[#F8F7F4]/95 backdrop-blur">

            {/* Main Navbar */}
            <nav className="section-container flex h-[76px] items-center justify-between">

                <Logo />

                {/* Desktop Navigation */}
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

                {/* Desktop User Actions */}
                <div className="hidden items-center gap-3 lg:flex">
                    {isPending ? (
                        <div className="h-10 w-24 animate-pulse rounded-lg bg-[#E7E3DC]" />
                    ) : user ? (
                        <div ref={profileRef} className="relative">

                            <button
                                type="button"
                                onClick={() => setProfileOpen(!profileOpen)}
                                aria-expanded={profileOpen}
                                aria-label="Toggle profile menu"
                                className="flex items-center gap-2 rounded-full border border-[#E7E3DC] bg-white p-1.5 pr-4 transition hover:border-[#B42332]/30"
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

                                <ChevronDown
                                    className={`h-4 w-4 shrink-0 text-[#78716C] transition-transform duration-200 ${profileOpen ? "rotate-180" : ""
                                        }`}
                                />
                            </button>

                            {/* Profile Dropdown */}
                            <div
                                className={`absolute right-0 top-14 w-52 origin-top-right rounded-xl border border-[#E7E3DC] bg-white p-2 shadow-xl transition-all duration-200 ${profileOpen
                                        ? "visible translate-y-0 scale-100 opacity-100"
                                        : "invisible -translate-y-2 scale-95 opacity-0"
                                    }`}
                            >
                                <Link
                                    href="/dashboard"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-[#292524] transition hover:bg-[#FCEDEF]"
                                >
                                    <LayoutDashboard size={17} />
                                    Dashboard
                                </Link>

                                <Link
                                    href="/dashboard/profile"
                                    onClick={() => setProfileOpen(false)}
                                    className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-[#292524] transition hover:bg-[#FCEDEF]"
                                >
                                    <UserCircle size={17} />
                                    My Profile
                                </Link>

                                <div className="my-1 border-t border-[#E7E3DC]" />

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-left text-sm text-[#B42332] transition hover:bg-[#FCEDEF]"
                                >
                                    <LogOut size={17} />
                                    Logout
                                </button>
                            </div>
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

                {/* Mobile Hamburger */}
                <button
                    type="button"
                    onClick={() => setMobileOpen(!mobileOpen)}
                    className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E7E3DC] text-[#292524] transition hover:bg-[#FCEDEF] lg:hidden"
                    aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
                    aria-expanded={mobileOpen}
                >
                    <Menu
                        className={`absolute h-6 w-6 transition-all duration-200 ${mobileOpen
                                ? "rotate-90 scale-0 opacity-0"
                                : "rotate-0 scale-100 opacity-100"
                            }`}
                    />

                    <X
                        className={`absolute h-6 w-6 transition-all duration-200 ${mobileOpen
                                ? "rotate-0 scale-100 opacity-100"
                                : "-rotate-90 scale-0 opacity-0"
                            }`}
                    />
                </button>
            </nav>

            {/* Mobile Backdrop */}
            <button
                type="button"
                onClick={closeMobileMenu}
                aria-label="Close navigation"
                aria-hidden={!mobileOpen}
                tabIndex={mobileOpen ? 0 : -1}
                className={`fixed inset-0 z-[60] bg-[#292524]/50 backdrop-blur-[2px] transition-all duration-300 lg:hidden ${mobileOpen
                        ? "visible opacity-100"
                        : "invisible opacity-0"
                    }`}
            />

            {/* Right Side Mobile Drawer */}
            <aside
                aria-label="Mobile navigation"
                aria-hidden={!mobileOpen}
                className={`fixed inset-y-0 right-0 z-[70] flex h-dvh w-[min(85vw,360px)] flex-col border-l border-[#E7E3DC] bg-[#F8F7F4] shadow-2xl transition-all duration-300 ease-out lg:hidden ${mobileOpen
                        ? "visible translate-x-0"
                        : "invisible translate-x-full"
                    }`}
            >
                {/* Drawer Header */}
                <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#E7E3DC] px-5">
                    <Logo />

                    <button
                        type="button"
                        onClick={closeMobileMenu}
                        aria-label="Close navigation"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E7E3DC] text-[#292524] transition hover:bg-[#FCEDEF] hover:text-[#B42332]"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Drawer Content */}
                <div className="flex flex-1 flex-col overflow-y-auto p-5">

                    <div className="mb-6">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#A8A29E]">
                            Navigation
                        </p>

                        <div className="flex flex-col gap-2">
                            <Link
                                href="/"
                                onClick={closeMobileMenu}
                                className={mobileLinkClass("/")}
                            >
                                Home
                            </Link>

                            <Link
                                href="/donation-requests"
                                onClick={closeMobileMenu}
                                className={mobileLinkClass("/donation-requests")}
                            >
                                Donation Requests
                            </Link>

                            {user && (
                                <Link
                                    href="/funding"
                                    onClick={closeMobileMenu}
                                    className={mobileLinkClass("/funding")}
                                >
                                    Funding
                                </Link>
                            )}
                        </div>
                    </div>

                    {user ? (
                        <>
                            <div className="mb-6 border-t border-[#E7E3DC] pt-5">
                                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#A8A29E]">
                                    Your Account
                                </p>

                                <div className="flex flex-col gap-2">
                                    <Link
                                        href="/dashboard"
                                        onClick={closeMobileMenu}
                                        className={mobileLinkClass("/dashboard")}
                                    >
                                        <LayoutDashboard size={19} />
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/dashboard/profile"
                                        onClick={closeMobileMenu}
                                        className={mobileLinkClass("/dashboard/profile")}
                                    >
                                        <UserCircle size={19} />
                                        My Profile
                                    </Link>
                                </div>
                            </div>

                            {/* User Information */}
                            <div className="mt-auto border-t border-[#E7E3DC] pt-5">
                                <div className="mb-4 flex items-center gap-3 rounded-xl bg-white p-3">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#FCEDEF] font-bold text-[#B42332]">
                                        {user.image ? (
                                            <img
                                                src={user.image}
                                                alt={user.name || "User"}
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            user.name?.charAt(0).toUpperCase() || "U"
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-semibold text-[#292524]">
                                            {user.name}
                                        </p>
                                        <p className="text-xs text-[#78716C]">
                                            RedHope Member
                                        </p>
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#F2C6CC] bg-[#FCEDEF] px-4 py-3 font-semibold text-[#B42332] transition hover:bg-[#F8DDE1]"
                                >
                                    <LogOut size={18} />
                                    Logout
                                </button>
                            </div>
                        </>
                    ) : (
                        <div className="mt-auto flex flex-col gap-3 border-t border-[#E7E3DC] pt-5">
                            <Link
                                href="/login"
                                onClick={closeMobileMenu}
                                className="rounded-xl border border-[#E7E3DC] bg-white px-5 py-3 text-center font-semibold text-[#292524] transition hover:bg-[#FCEDEF]"
                            >
                                Login
                            </Link>

                            <Link
                                href="/register"
                                onClick={closeMobileMenu}
                                className="primary-btn text-center"
                            >
                                Join as Donor
                            </Link>
                        </div>
                    )}
                </div>

                {/* Drawer Footer */}
                <div className="shrink-0 border-t border-[#E7E3DC] px-5 py-4">
                    <p className="text-center text-xs text-[#A8A29E]">
                        Every Drop Counts. Every Life Matters.
                    </p>
                </div>
            </aside>
        </header>
    );
}
