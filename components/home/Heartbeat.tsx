
"use client";

import { motion, useReducedMotion } from "framer-motion";

interface HeartbeatProps {
    className?: string;
}

export default function Heartbeat({ className = "" }: HeartbeatProps) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div
            className={className}
            role="img"
            aria-label="Heartbeat line"
        >
            <svg
                viewBox="0 0 600 80"
                className="h-auto w-full overflow-visible"
                fill="none"
                aria-hidden="true"
            >
                {/* Subtle baseline */}
                <path
                    d="M0 40 H600"
                    stroke="#F4C6CB"
                    strokeWidth="1.5"
                    strokeDasharray="5 8"
                />

                {/* Animated heartbeat */}
                <motion.path
                    d="M0 40 H170 L195 40 L215 14 L235 66 L255 29 L275 40 H600"
                    stroke="#B42332"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0, opacity: 0.7 }}
                    animate={
                        shouldReduceMotion
                            ? { pathLength: 1, opacity: 1 }
                            : { pathLength: [0, 1], opacity: [0.7, 1] }
                    }
                    transition={
                        shouldReduceMotion
                            ? { duration: 0 }
                            : {
                                duration: 2.5,
                                repeat: Infinity,
                                repeatDelay: 0.8,
                                ease: "easeInOut",
                            }
                    }
                />
            </svg>
        </div>
    );
}
