"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import Logo from "./Logo";

export default function Footer() {
    const { data: session } = authClient.useSession();
    const user = session?.user;

    return (
        <footer className="bg-[#292524] pt-16 pb-8 text-[#E7E3DC]">
            <div className="section-container">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        <Logo />

                        <p className="mt-5 max-w-xs text-sm leading-7 text-[#BEB8B1]">
                            Connecting people who need blood with people willing to give.
                            Together, we can make every drop count.
                        </p>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold text-white">Explore</h3>

                        <div className="flex flex-col gap-3 text-sm text-[#BEB8B1]">
                            <Link href="/" className="hover:text-[#F08A93]">Home</Link>
                            <Link href="/donation-requests" className="hover:text-[#F08A93]">
                                Donation Requests
                            </Link>
                            <Link href="/search" className="hover:text-[#F08A93]">
                                Search Donors
                            </Link>

                            {user && (
                                <Link href="/funding" className="hover:text-[#F08A93]">
                                    Funding
                                </Link>
                            )}
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold text-white">Get involved</h3>

                        <div className="flex flex-col gap-3 text-sm text-[#BEB8B1]">
                            <Link href="/register" className="hover:text-[#F08A93]">
                                Join as a Donor
                            </Link>
                            <Link href="/login" className="hover:text-[#F08A93]">
                                Login
                            </Link>
                            <Link href="/dashboard" className="hover:text-[#F08A93]">
                                Dashboard
                            </Link>
                        </div>
                    </div>

                    <div>
                        <h3 className="mb-5 font-bold text-white">Contact</h3>

                        <div className="space-y-3 text-sm text-[#BEB8B1]">
                            <p>+880 1700-123456</p>
                            <p>hello@redhope.org</p>
                            <p>Bangladesh</p>
                        </div>
                    </div>
                </div>

                <div className="mt-14 border-t border-white/15 pt-7 text-center text-sm text-[#BEB8B1]">
                    © 2026 RedHope — Blood Donation Application.
                    All rights reserved.
                </div>
            </div>
        </footer>
    );
}