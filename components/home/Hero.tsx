
"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { motion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import BloodDrop from "./BloodDrop";

export default function Hero() {
    const { data: session } = authClient.useSession();
    const user = session?.user;

    const isDonor = user?.role === "donor";

    const primaryLink = !user
        ? "/register"
        : isDonor
            ? "/dashboard/create-donation-request"
            : "/dashboard";

    const primaryLabel = !user
        ? "Join as a Donor"
        : isDonor
            ? "Create Donation Request"
            : "Go to Dashboard";

    return (
        <section className="overflow-hidden bg-[#F8F7F4]">
            <div className="section-container grid min-h-[610px] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">

                {/* Hero Content */}
                <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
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
                        <Link href={primaryLink} className="primary-btn">
                            {primaryLabel}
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
                </motion.div>

                {/* Animated Blood Drop */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.85 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.9,
                        delay: 0.2,
                        ease: "easeOut",
                    }}
                    className="relative mx-auto flex h-[420px] w-full max-w-[480px] items-center justify-center"
                >
                    <BloodDrop />
                </motion.div>

            </div>
        </section>
    );
}
