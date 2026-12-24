
"use client";

import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Search } from "lucide-react";
import BloodDrop from "./BloodDrop";
import Heartbeat from "./Heartbeat";

const decorations = [
    { top: "12%", left: "8%", size: 18 },
    { top: "25%", left: "48%", size: 12 },
    { top: "70%", left: "8%", size: 14 },
    { top: "82%", left: "42%", size: 20 },
    { top: "16%", left: "88%", size: 13 },
    { top: "76%", left: "92%", size: 17 },
];

const headline = "Someone nearby is waiting for your type.";

export default function Hero() {
    const { data: session } = authClient.useSession();
    const user = session?.user;
    const shouldReduceMotion = useReducedMotion();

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
        <section className="relative isolate overflow-hidden bg-[#F8F7F4]">

            {/* Soft background atmosphere */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
            >
                <div className="hero-grid-overlay absolute inset-0" />

                <div className="absolute -right-40 top-0 h-[500px] w-[500px] rounded-full bg-[radial-gradient(circle,rgba(180,35,50,0.12),transparent_68%)] blur-2xl" />

                <div className="absolute -bottom-40 left-0 h-[400px] w-[400px] rounded-full bg-[radial-gradient(circle,rgba(180,35,50,0.07),transparent_70%)] blur-2xl" />
            </div>

            {/* Floating decorative blood cells */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 hidden overflow-hidden sm:block"
            >
                {decorations.map((item, index) => (
                    <motion.span
                        key={index}
                        className="absolute rounded-full border border-[#B42332]/20 bg-[#FCEDEF]/70 shadow-[inset_0_0_0_4px_rgba(180,35,50,0.07)]"
                        style={{
                            top: item.top,
                            left: item.left,
                            width: item.size,
                            height: item.size,
                        }}
                        animate={
                            shouldReduceMotion
                                ? {}
                                : {
                                    y: [0, -14, 0],
                                    x: [0, 8, 0],
                                    rotate: [0, 30, 0],
                                }
                        }
                        transition={{
                            duration: 5 + index,
                            delay: index * 0.3,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                    />
                ))}
            </div>

            <div className="section-container relative z-10 grid min-h-[610px] items-center gap-12 py-16 lg:grid-cols-[1.1fr_0.9fr]">

                {/* Hero Content */}
                <motion.div
                    initial={shouldReduceMotion ? false : { opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                >
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#F4C6CB] bg-[#FCEDEF] px-4 py-2 text-sm font-semibold text-[#B42332]">
                        <span className="animate-pulse">♥</span>
                        Find a donor. Be a donor.
                    </div>

                    <h1
                        aria-label={headline}
                        className="display-font max-w-[650px] text-[42px] leading-[1.12] font-bold tracking-tight text-[#292524] sm:text-[54px] lg:text-[62px]"
                    >
                        {headline.split(" ").map((word, index) => (
                            <motion.span
                                key={index}
                                aria-hidden="true"
                                className="mr-[0.24em] inline-block last:mr-0"
                                initial={
                                    shouldReduceMotion
                                        ? false
                                        : { opacity: 0, y: 18 }
                                }
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.45,
                                    delay: shouldReduceMotion ? 0 : 0.15 + index * 0.055,
                                }}
                            >
                                {word}
                            </motion.span>
                        ))}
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

                {/* Existing Animated Blood Drop — hidden on mobile */}
                <motion.div
                    initial={
                        shouldReduceMotion
                            ? false
                            : { opacity: 0, scale: 0.85 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                        duration: 0.9,
                        delay: 0.2,
                        ease: "easeOut",
                    }}
                    className="relative mx-auto hidden h-[420px] w-full max-w-[480px] items-center justify-center sm:flex"
                >
                    <BloodDrop />
                </motion.div>

            </div>
        </section>
    );
}
