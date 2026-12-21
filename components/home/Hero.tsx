"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { ArrowRight, Search } from "lucide-react";

export default function Hero() {
    const { data: session } = authClient.useSession();
    const user = session?.user;

    return (
        <section className="overflow-hidden bg-[#F8F7F4]">
            <div className="section-container grid min-h-[610px] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">
                <div>
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#F4C6CB] bg-[#FCEDEF] px-4 py-2 text-sm font-semibold text-[#B42332]">
                        <span>♥</span>
                        Find a donor. Be a donor.
                    </div>

                    <h1 className="display-font max-w-[650px] text-[42px] leading-[1.12] font-bold tracking-tight text-[#292524] sm:text-[54px] lg:text-[62px]">
                        Someone nearby is waiting for your type.
                    </h1>

                    <p className="mt-7 max-w-[510px] text-lg leading-8 text-[#5B6470]">
                        Join a community of donors, post a request in minutes, and find
                        the right blood group close to home. One small act can make a
                        lifetime of difference.
                    </p>

                    <div className="mt-9 flex flex-col gap-3 sm:flex-row">
                        <Link
                            href={user ? "/dashboard" : "/register"}
                            className="primary-btn"
                        >
                            {user ? "Go to Dashboard" : "Join as a Donor"}
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Link>

                        <Link href="/search" className="outline-btn">
                            <Search className="mr-2 h-4 w-4" />
                            Search Donors
                        </Link>
                    </div>

                    <p className="mt-5 text-sm text-[#5B6470]">
                        ✓ Free to join <span className="mx-2">·</span> Takes about 2 minutes
                    </p>
                </div>

                <div className="relative mx-auto flex h-[420px] w-full max-w-[480px] items-center justify-center">
                    <div className="absolute h-[350px] w-[350px] rounded-full bg-[#FCEDEF] sm:h-[400px] sm:w-[400px]" />

                    <div className="relative z-10 flex h-[230px] w-[230px] items-center justify-center rounded-full border-[16px] border-white bg-[#B42332] shadow-[0_25px_70px_rgba(180,35,50,0.2)] sm:h-[270px] sm:w-[270px]">
                        <div className="text-center text-white">
                            <div className="text-[90px] leading-none">♥</div>
                            <p className="display-font mt-3 text-3xl font-bold">Give Life</p>
                            <p className="mt-1 text-sm text-white/80">Share the gift of hope</p>
                        </div>
                    </div>

                    <div className="absolute top-12 left-0 z-20 rounded-2xl border border-[#E7E3DC] bg-white p-4 shadow-lg">
                        <p className="display-font text-3xl font-bold text-[#B42332]">O+</p>
                        <p className="text-xs font-semibold text-[#5B6470]">Blood group</p>
                    </div>

                    <div className="absolute right-0 bottom-14 z-20 rounded-2xl border border-[#E7E3DC] bg-white p-4 shadow-lg">
                        <div className="flex items-center gap-2">
                            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEDEF] text-xl text-[#B42332]">
                                ♥
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#292524]">B+ · Savar</p>
                                <p className="text-xs text-[#5B6470]">Needed today</p>
                            </div>
                        </div>
                    </div>

                    <div className="absolute top-5 right-8 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-lg">
                        +
                    </div>

                    <div className="absolute bottom-5 left-10 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#B42332] text-xl text-white shadow-lg">
                        ♥
                    </div>
                </div>
            </div>
        </section>
    );
}