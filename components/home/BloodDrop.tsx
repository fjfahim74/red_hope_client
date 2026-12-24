
"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const TYPES = ["O−", "A+", "B+", "AB+", "O+", "A−", "B−", "AB−"];

const DROP =
    "M100 8 C100 8 30 100 30 165 A70 70 0 0 0 170 165 C170 100 100 8 100 8 Z";

const WAVE =
    "M0 14 Q25 -4 50 14 T100 14 T150 14 T200 14 T250 14 T300 14 T350 14 T400 14 V300 H0 Z";

export default function BloodDrop() {
    const [index, setIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setIndex((current) => (current + 1) % TYPES.length);
        }, 2200);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative mx-auto w-full max-w-[380px]">

            {/* Rotating circular text */}
            {/* Rotating circular text */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[135%] -translate-x-1/2 -translate-y-1/2">
                <motion.svg
                    viewBox="0 0 300 300"
                    className="h-full w-full"
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 40,
                        repeat: Infinity,
                        ease: "linear",
                        repeatType: "loop",
                    }}
                    aria-hidden="true"
                >
                    <defs>
                        <path
                            id="redhope-blood-circle"
                            d="M150 150 m-120 0 a120 120 0 1 1 240 0 a120 120 0 1 1 -240 0"
                        />
                    </defs>

                    <text className="fill-[#B42332]/50 font-mono text-[10px] uppercase">
                        <textPath
                            href="#redhope-blood-circle"
                            textLength="745"
                            lengthAdjust="spacing"
                        >
                            Every 2 seconds ✦ someone needs blood ✦ be the one ✦ give life ✦
                        </textPath>
                    </text>
                </motion.svg>
            </div>

            {/* Red background glow */}
            <div className="absolute inset-0 -z-10 scale-150 rounded-full bg-[radial-gradient(circle,rgba(180,35,50,0.35),transparent_60%)] blur-2xl" />

            {/* Main floating blood drop */}
            <motion.div
                className="relative aspect-[200/260] w-full"
                animate={{ y: [0, -14, 0] }}
                transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                <svg
                    viewBox="0 0 200 260"
                    className="h-full w-full overflow-visible"
                    aria-hidden="true"
                >
                    <defs>
                        <clipPath id="redhope-drop-clip">
                            <path d={DROP} />
                        </clipPath>

                        <linearGradient
                            id="redhope-liquid"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0" stopColor="#ff3b4e" />
                            <stop offset="1" stopColor="#5a0510" />
                        </linearGradient>

                        <linearGradient
                            id="redhope-liquid-dark"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                        >
                            <stop offset="0" stopColor="#b30c20" />
                            <stop offset="1" stopColor="#2a050a" />
                        </linearGradient>

                        <linearGradient
                            id="redhope-rim"
                            x1="0"
                            y1="0"
                            x2="1"
                            y2="1"
                        >
                            <stop offset="0" stopColor="#ff8a96" />
                            <stop offset="1" stopColor="#e0112b" />
                        </linearGradient>
                    </defs>

                    <path d={DROP} fill="rgba(255,255,255,0.03)" />

                    {/* Animated liquid inside the drop */}
                    <g clipPath="url(#redhope-drop-clip)">
                        <motion.g
                            animate={{ y: [10, 5, 10] }}
                            transition={{
                                duration: 7,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                        >
                            <g transform="translate(0 10)">
                                <motion.g
                                    animate={{ x: [0, -200] }}
                                    transition={{
                                        duration: 4.5,
                                        repeat: Infinity,
                                        ease: "linear",
                                        repeatType: "reverse",
                                    }}
                                >
                                    <path
                                        d={WAVE}
                                        fill="url(#redhope-liquid-dark)"
                                        opacity=".9"
                                    />
                                </motion.g>
                            </g>

                            <motion.g
                                animate={{ x: [0, -200] }}
                                transition={{
                                    duration: 7,
                                    repeat: Infinity,
                                    ease: "linear",
                                }}
                            >
                                <path
                                    d={WAVE}
                                    fill="url(#redhope-liquid)"
                                    opacity=".92"
                                />
                            </motion.g>
                        </motion.g>
                    </g>

                    {/* Drop outline and highlights */}
                    <path
                        d={DROP}
                        fill="none"
                        stroke="url(#redhope-rim)"
                        strokeWidth="1.6"
                    />

                    <path
                        d="M58 150C58 126 74 96 90 70"
                        stroke="#fff"
                        strokeOpacity=".4"
                        strokeWidth="5"
                        strokeLinecap="round"
                        fill="none"
                    />

                    <circle
                        cx="52"
                        cy="172"
                        r="3"
                        fill="#fff"
                        fillOpacity=".5"
                    />
                </svg>

                {/* Changing blood group */}
                <div className="pointer-events-none absolute inset-x-0 top-[50%] flex justify-center">
                    <AnimatePresence mode="wait">
                        <motion.span
                            key={TYPES[index]}
                            initial={{
                                y: 24,
                                opacity: 0,
                                filter: "blur(8px)",
                            }}
                            animate={{
                                y: 0,
                                opacity: 1,
                                filter: "blur(0px)",
                            }}
                            exit={{
                                y: -24,
                                opacity: 0,
                                filter: "blur(8px)",
                            }}
                            transition={{ duration: 0.4 }}
                            className="display-font text-7xl font-medium text-white drop-shadow-[0_4px_20px_rgba(0,0,0,0.5)] sm:text-8xl"
                        >
                            {TYPES[index]}
                        </motion.span>
                    </AnimatePresence>
                </div>
            </motion.div>

            {/* Floating information cards */}
            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute -right-2 top-[8%] rounded-2xl border border-[#E7E3DC] bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md"
            >
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#B42332]">
                    One donation
                </p>
                <p className="display-font text-2xl font-bold text-[#292524]">
                    up to 3 lives
                </p>
            </motion.div>

            <motion.div
                animate={{ y: [0, 12, 0] }}
                transition={{
                    duration: 6.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                    delay: 1,
                }}
                className="absolute -left-4 bottom-[12%] rounded-2xl border border-[#E7E3DC] bg-white/90 px-4 py-3 shadow-lg backdrop-blur-md"
            >
                <p className="font-mono text-[10px] uppercase tracking-widest text-[#B42332]">
                    Takes about
                </p>
                <p className="display-font text-2xl font-bold text-[#292524]">
                    10 minutes
                </p>
            </motion.div>
        </div>
    );
}
