
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    LayoutDashboard,
    Heart,
    PlusSquare,
    UserCircle,
    Users,
    FileText,
    Home,
    Search,
    Wallet,
    Menu,
    X,
    LogOut,
    ExternalLink,
    ChevronDown,
    MessageCircle,
    type LucideIcon,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import Logo from "@/components/shared/Logo";
import { useChatbot } from "@/components/chatbot/ChatbotProvider";

interface NavItem {
    label: string;
    href: string;
    icon: LucideIcon;
}

const navigation: Record<string, NavItem[]> = {
    donor: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        {
            label: "My Donation Requests",
            href: "/dashboard/my-donation-requests",
            icon: FileText,
        },
        {
            label: "Create Donation Request",
            href: "/dashboard/create-donation-request",
            icon: PlusSquare,
        },
        { label: "My Profile", href: "/dashboard/profile", icon: UserCircle },
    ],

    volunteer: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        {
            label: "All Donation Requests",
            href: "/dashboard/all-blood-donation-request",
            icon: Heart,
        },
        { label: "My Profile", href: "/dashboard/profile", icon: UserCircle },
    ],

    admin: [
        { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
        { label: "All Users", href: "/dashboard/all-users", icon: Users },
        {
            label: "All Donation Requests",
            href: "/dashboard/all-blood-donation-request",
            icon: Heart,
        },
        { label: "My Profile", href: "/dashboard/profile", icon: UserCircle },
    ],
};

const exploreLinks: NavItem[] = [
    { label: "Browse Requests", href: "/donation-requests", icon: Search },
    { label: "Funding", href: "/funding", icon: Wallet },
    { label: "Home", href: "/", icon: Home },
];

export default function DashboardLayout({
    children,
}: {
    children: ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { openChat } = useChatbot();

    const { data: session, isPending } = authClient.useSession();

    const [menuOpen, setMenuOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [isSigningOut, setIsSigningOut] = useState(false);
    const [logoutError, setLogoutError] = useState("");

    const user = session?.user;
    const role = user?.role ?? "donor";
    const userName = user?.name || "User";
    const userImage = user?.image;

    const links = navigation[role] ?? navigation.donor;

    const isActive = (href: string) => {
        if (href === "/dashboard") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const getPageTitle = () => {
        if (pathname.endsWith("/edit")) return "Edit Donation Request";
        if (pathname.endsWith("/profile")) return "My Profile";

        const currentLink = links.find((item) => isActive(item.href));

        return currentLink?.label ?? "Dashboard";
    };

    useEffect(() => {
        setMenuOpen(false);
        setProfileOpen(false);
        setLogoutError("");
    }, [pathname]);

    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/login?callbackUrl=%2Fdashboard");
        }
    }, [isPending, session, router]);

    const handleLogout = async () => {
        try {
            setIsSigningOut(true);
            setLogoutError("");

            const { error } = await authClient.signOut();

            if (error) {
                setLogoutError("Unable to sign out. Please try again.");
                return;
            }

            router.replace("/login");
            router.refresh();
        } catch {
            setLogoutError("Something went wrong. Please try again.");
        } finally {
            setIsSigningOut(false);
        }
    };

    const renderNavLink = (item: NavItem) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        return (
            <Link
                key={item.href}
                href={item.href}
                onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-lg border-l-[3px] px-3 py-3 text-sm font-medium transition-colors ${active
                    ? "border-[#F08A93] bg-[#FCEDEF]/10 text-white"
                    : "border-transparent text-[#E7E3DC]/70 hover:bg-white/5 hover:text-white"
                    }`}
            >
                <Icon size={19} strokeWidth={1.75} />
                {item.label}
            </Link>
        );
    };

    if (isPending || !session) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F8F7F4]">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-[#F4C6CB] border-t-[#B42332]" />
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full overflow-x-clip bg-[#F8F7F4] lg:flex">

            {/* Mobile backdrop */}
            {menuOpen && (
                <button
                    type="button"
                    onClick={() => setMenuOpen(false)}
                    className="fixed inset-0 z-40 bg-[#292524]/50 lg:hidden"
                    aria-label="Close navigation"
                />
            )}

            {/* Sidebar */}
            <aside
                aria-label="Dashboard navigation"
                className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-white/10 bg-[#292524] p-5 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:shrink-0 lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Logo */}
                <div className="flex items-center justify-between">
                    <Logo dark />

                    <button
                        type="button"
                        onClick={() => setMenuOpen(false)}
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-white/70 hover:bg-white/10 lg:hidden"
                        aria-label="Close navigation"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Role */}
                <div className="mt-8">
                    <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${role === "admin"
                            ? "bg-white text-[#292524]"
                            : role === "volunteer"
                                ? "bg-[#FCEDEF] text-[#B42332]"
                                : "border border-white/30 text-[#E7E3DC]"
                            }`}
                    >
                        {role} Dashboard
                    </span>
                </div>

                {/* Main navigation */}
                <nav className="mt-6 flex-1 space-y-2 overflow-y-auto">
                    {links.map(renderNavLink)}

                    {/* Explore */}
                    <div className="mt-7 border-t border-white/10 pt-5">
                        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-[0.15em] text-white/40">
                            Explore
                        </p>

                        {exploreLinks.map((item) => {
                            const Icon = item.icon;

                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    onClick={() => setMenuOpen(false)}
                                    className="flex min-h-11 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-[#E7E3DC]/70 transition hover:bg-white/5 hover:text-white"
                                >
                                    <Icon size={19} strokeWidth={1.75} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </div>
                </nav>

                {/* Sidebar profile */}
                <div className="space-y-3 border-t border-white/10 pt-4">
                    <div className="flex items-center gap-3">
                        <Link
                            href="/dashboard/profile"
                            onClick={() => setMenuOpen(false)}
                            className="flex min-w-0 flex-1 items-center gap-3"
                        >
                            {userImage ? (
                                <img
                                    src={userImage}
                                    alt={userName}
                                    className="h-10 w-10 shrink-0 rounded-full border border-white/20 object-cover"
                                />
                            ) : (
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FCEDEF] font-semibold text-[#B42332]">
                                    {userName.charAt(0).toUpperCase()}
                                </span>
                            )}

                            <span className="min-w-0">
                                <span className="block truncate text-sm font-semibold text-white">
                                    {userName}
                                </span>
                                <span className="mt-0.5 block text-xs capitalize text-white/50">
                                    {role}
                                </span>
                            </span>
                        </Link>

                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={isSigningOut}
                            aria-label="Logout"
                            title="Logout"
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-[#F08A93] disabled:opacity-50"
                        >
                            <LogOut size={19} />
                        </button>
                    </div>

                    <Link
                        href="/"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
                    >
                        <ExternalLink size={18} />
                        Back to Website
                    </Link>
                </div>
            </aside>

            {/* Main content */}
            <div className="min-h-screen min-w-0 flex-1">

                {/* Header */}
                <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#E7E3DC] bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">

                    <div className="flex min-w-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMenuOpen(true)}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E7E3DC] text-[#292524] transition hover:bg-[#FCEDEF] lg:hidden"
                            aria-label="Open navigation"
                            aria-expanded={menuOpen}
                        >
                            <Menu size={21} />
                        </button>

                        <div className="min-w-0">
                            <p className="hidden text-xs text-[#9A9690] sm:block">
                                RedHope / {role} dashboard
                            </p>

                            <h1 className="truncate text-lg font-semibold text-[#292524]">
                                {getPageTitle()}
                            </h1>
                        </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                        <button
                            type="button"
                            onClick={openChat}
                            className="flex h-10 items-center gap-2 rounded-lg border border-[#E7E3DC] bg-white px-3 text-sm font-semibold text-[#292524] transition hover:bg-[#FCEDEF] hover:text-[#B42332]"
                            aria-label="Ask Donation Helper"
                        >
                            <MessageCircle size={17} />
                            <span>Ask</span>
                        </button>

                        {/* Profile dropdown */}
                        <div className="relative">
                            <button
                                type="button"
                                onClick={() => setProfileOpen(!profileOpen)}
                                aria-expanded={profileOpen}
                                aria-label="Open profile menu"
                                className="flex items-center gap-2 rounded-full border border-[#E7E3DC] py-1 pl-1 pr-3 transition hover:bg-[#F8F7F4]"
                            >
                                {userImage ? (
                                    <img
                                        src={userImage}
                                        alt={userName}
                                        className="h-9 w-9 rounded-full object-cover"
                                    />
                                ) : (
                                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEDEF] font-semibold text-[#B42332]">
                                        {userName.charAt(0).toUpperCase()}
                                    </span>
                                )}

                                <span className="hidden max-w-32 truncate text-sm font-semibold text-[#292524] sm:block">
                                    {userName}
                                </span>

                                <ChevronDown size={15} className="text-[#727880]" />
                            </button>

                            {profileOpen && (
                                <>
                                    <button
                                        type="button"
                                        aria-label="Close profile menu"
                                        onClick={() => setProfileOpen(false)}
                                        className="fixed inset-0 z-30 cursor-default"
                                    />

                                    <div className="absolute right-0 z-40 mt-3 w-64 overflow-hidden rounded-xl border border-[#E7E3DC] bg-white shadow-lg">
                                        <div className="border-b border-[#E7E3DC] px-4 py-4">
                                            <p className="truncate text-sm font-semibold text-[#292524]">
                                                {userName}
                                            </p>

                                            <p className="mt-1 truncate text-xs text-[#727880]">
                                                {user?.email ?? ""}
                                            </p>

                                            <span className="mt-3 inline-flex rounded-full bg-[#FCEDEF] px-3 py-1 text-xs font-semibold capitalize text-[#B42332]">
                                                {role}
                                            </span>
                                        </div>

                                        <div className="p-2">
                                            <Link
                                                href="/dashboard/profile"
                                                onClick={() => setProfileOpen(false)}
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#292524] transition hover:bg-[#F8F7F4]"
                                            >
                                                <UserCircle size={17} />
                                                My Profile
                                            </Link>

                                            <Link
                                                href="/"
                                                onClick={() => setProfileOpen(false)}
                                                className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#292524] transition hover:bg-[#F8F7F4]"
                                            >
                                                <Home size={17} />
                                                Back to Website
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={handleLogout}
                                                disabled={isSigningOut}
                                                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-[#B42332] transition hover:bg-[#FCEDEF] disabled:opacity-50"
                                            >
                                                <LogOut size={17} />
                                                {isSigningOut ? "Signing out..." : "Logout"}
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {logoutError && (
                    <div
                        role="alert"
                        className="mx-4 mt-4 rounded-lg border border-[#F4C6CB] bg-[#F8DADD] px-4 py-3 text-sm text-[#7A1721] sm:mx-6 lg:mx-8"
                    >
                        {logoutError}
                    </div>
                )}

                <main className="min-h-[calc(100vh-4rem)] w-full min-w-0 pb-20">
                    <div
                        className={
                            role === "admin" || role === "volunteer"
                                ? "px-4 py-8 sm:px-6 lg:px-8"
                                : ""
                        }
                    >
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
