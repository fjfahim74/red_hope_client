
"use client";

import { useState } from "react";
import {
    AnimatePresence,
    motion,
    useReducedMotion,
} from "framer-motion";

const TYPES = [
    "O-",
    "O+",
    "A-",
    "A+",
    "B-",
    "B+",
    "AB-",
    "AB+",
] as const;

type BloodType = (typeof TYPES)[number];

const DONATE: Record<BloodType, BloodType[]> = {
    "O-": ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"],
    "O+": ["O+", "A+", "B+", "AB+"],
    "A-": ["A-", "A+", "AB-", "AB+"],
    "A+": ["A+", "AB+"],
    "B-": ["B-", "B+", "AB-", "AB+"],
    "B+": ["B+", "AB+"],
    "AB-": ["AB-", "AB+"],
    "AB+": ["AB+"],
};

const RECEIVE: Record<BloodType, BloodType[]> = {
    "O-": ["O-"],
    "O+": ["O-", "O+"],
    "A-": ["O-", "A-"],
    "A+": ["O-", "O+", "A-", "A+"],
    "B-": ["O-", "B-"],
    "B+": ["O-", "O+", "B-", "B+"],
    "AB-": ["O-", "A-", "B-", "AB-"],
    "AB+": [...TYPES],
};

const FACTS: Record<BloodType, string> = {
    "O-": "Your red cells can help people of every blood group. O negative is especially important when blood type is not yet known.",
    "O+": "Your red cells can reach all positive blood groups, making O positive useful to many patients.",
    "A-": "Your red cells can help A and AB patients, whether they are Rh negative or positive.",
    "A+": "Your red cells can reach A positive and AB positive patients.",
    "B-": "Your red cells can help B and AB patients across both Rh types.",
    "B+": "Your red cells can reach B positive and AB positive patients.",
    "AB-": "Your red cells can help both AB negative and AB positive patients.",
    "AB+": "Your red cells can be received by patients of the AB positive group only.",
};

const showType = (type: string) => type.replace("-", "−");

const CENTER = 200;
const RADIUS = 140;

const ringPosition = (index: number) => {
    const angle = ((-90 + (index * 360) / 7) * Math.PI) / 180;

    return {
        x: CENTER + RADIUS * Math.cos(angle),
        y: CENTER + RADIUS * Math.sin(angle),
    };
};

export default function Compatibility() {
    const [selected, setSelected] = useState<BloodType>("O-");
    const shouldReduceMotion = useReducedMotion();

    const others = TYPES.filter((type) => type !== selected);

    const getPosition = (type: BloodType) => {
        if (type === selected) {
            return { x: CENTER, y: CENTER };
        }

        return ringPosition(others.indexOf(type));
    };

    return (
        <section
            id="compatibility"
            className="relative overflow-hidden bg-[#F8F7F4] py-24 sm:py-28"
        >
            {/* Background atmosphere */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(180,35,50,0.07),transparent_68%)]"
            />

            <div className="section-container relative grid items-center gap-12 lg:grid-cols-2 lg:gap-16">

                {/* Compatibility diagram */}
                <motion.div
                    className="order-2 lg:order-1"
                    initial={
                        shouldReduceMotion
                            ? false
                            : { opacity: 0, scale: 0.94 }
                    }
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.7 }}
                >
                    <div className="mx-auto w-full max-w-[480px]">
                        <svg
                            viewBox="0 0 400 400"
                            className="w-full overflow-visible"
                            role="img"
                            aria-label={`Blood compatibility diagram for ${showType(selected)}`}
                        >
                            <defs>
                                <radialGradient id="compatibility-glow">
                                    <stop offset="0%" stopColor="#B42332" stopOpacity=".17" />
                                    <stop offset="100%" stopColor="#B42332" stopOpacity="0" />
                                </radialGradient>
                            </defs>

                            {/* Background circles */}
                            <circle
                                cx={CENTER}
                                cy={CENTER}
                                r={RADIUS}
                                fill="none"
                                stroke="#E7E3DC"
                                strokeWidth="1.5"
                                strokeDasharray="3 8"
                            />

                            <circle
                                cx={CENTER}
                                cy={CENTER}
                                r={RADIUS * 0.55}
                                fill="none"
                                stroke="#E7E3DC"
                                strokeWidth="1"
                                strokeDasharray="2 8"
                            />

                            {/* Compatibility connections */}
                            {others.map((type) => {
                                const position = getPosition(type);

                                const canGive = DONATE[selected].includes(type);
                                const canReceive = RECEIVE[selected].includes(type);

                                if (!canGive && !canReceive) {
                                    return null;
                                }

                                const path = canGive
                                    ? `M${CENTER} ${CENTER} L${position.x} ${position.y}`
                                    : `M${position.x} ${position.y} L${CENTER} ${CENTER}`;

                                const connectionColor = canGive
                                    ? "#B42332"
                                    : "#B58B65";

                                return (
                                    <g key={selected + type}>
                                        <motion.path
                                            d={path}
                                            stroke={connectionColor}
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            fill="none"
                                            initial={{
                                                pathLength: 0,
                                                opacity: 0,
                                            }}
                                            animate={{
                                                pathLength: 1,
                                                opacity: 0.65,
                                            }}
                                            transition={{
                                                duration: shouldReduceMotion ? 0 : 0.8,
                                                delay: shouldReduceMotion ? 0 : 0.15,
                                            }}
                                        />

                                        {/* Moving connection particle */}
                                        <circle
                                            r="3.5"
                                            fill={connectionColor}
                                        >
                                            {!shouldReduceMotion && (
                                                <animateMotion
                                                    dur="2.2s"
                                                    repeatCount="indefinite"
                                                    path={path}
                                                />
                                            )}
                                        </circle>
                                    </g>
                                );
                            })}

                            {/* Center glow */}
                            <motion.circle
                                key={selected}
                                cx={CENTER}
                                cy={CENTER}
                                r="40"
                                fill="url(#compatibility-glow)"
                                initial={{ scale: 0.5, opacity: 0.8 }}
                                animate={
                                    shouldReduceMotion
                                        ? { scale: 1, opacity: 0.8 }
                                        : {
                                            scale: [1, 1.8],
                                            opacity: [0.7, 0],
                                        }
                                }
                                transition={{
                                    duration: shouldReduceMotion ? 0 : 1.8,
                                    repeat: shouldReduceMotion ? 0 : Infinity,
                                }}
                            />

                            {/* Blood group nodes */}
                            {TYPES.map((type) => {
                                const position = getPosition(type);
                                const isSelected = type === selected;
                                const canGive =
                                    DONATE[selected].includes(type) && !isSelected;
                                const canReceive =
                                    RECEIVE[selected].includes(type) && !isSelected;

                                const fill = isSelected
                                    ? "#B42332"
                                    : canGive
                                        ? "#FCEDEF"
                                        : canReceive
                                            ? "#F3EADF"
                                            : "#FFFFFF";

                                const stroke = isSelected
                                    ? "#B42332"
                                    : canGive
                                        ? "#B42332"
                                        : canReceive
                                            ? "#B58B65"
                                            : "#D8D4CE";

                                const textColor = isSelected
                                    ? "#FFFFFF"
                                    : canGive
                                        ? "#B42332"
                                        : canReceive
                                            ? "#806342"
                                            : "#A8A29E";

                                return (
                                    <motion.g
                                        key={type}
                                        initial={false}
                                        animate={{
                                            x: position.x,
                                            y: position.y,
                                        }}
                                        transition={
                                            shouldReduceMotion
                                                ? { duration: 0 }
                                                : {
                                                    type: "spring",
                                                    stiffness: 90,
                                                    damping: 16,
                                                }
                                        }
                                    >
                                        <motion.circle
                                            cx={0}
                                            cy={0}
                                            initial={false}
                                            animate={{
                                                r: isSelected ? 39 : 23,
                                                fill,
                                                stroke,
                                            }}
                                            transition={{ duration: 0.4 }}
                                            strokeWidth="1.7"
                                        />

                                        <motion.text
                                            x={0}
                                            y={1}
                                            textAnchor="middle"
                                            dominantBaseline="central"
                                            initial={false}
                                            animate={{
                                                fontSize: isSelected ? 27 : 15,
                                                fill: textColor,
                                            }}
                                            className="pointer-events-none font-bold"
                                        >
                                            {showType(type)}
                                        </motion.text>
                                    </motion.g>
                                );
                            })}
                        </svg>

                        {/* Diagram legend */}
                        <div className="mt-3 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-[#5B6470]">
                            <span className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#B42332]" />
                                Can give to
                            </span>

                            <span className="flex items-center gap-2">
                                <span className="h-2.5 w-2.5 rounded-full bg-[#B58B65]" />
                                Can receive from
                            </span>
                        </div>
                    </div>
                </motion.div>

                {/* Controls and information */}
                <div className="order-1 lg:order-2">
                    <div>
                        <p className="mb-4 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                            Blood compatibility
                        </p>

                        <h2 className="display-font text-4xl leading-tight font-bold text-[#292524] sm:text-5xl">
                            Find out who your blood can{" "}
                            <span className="italic text-[#B42332]">reach.</span>
                        </h2>

                        <p className="mt-5 max-w-lg leading-7 text-[#5B6470]">
                            Every blood group has its own reach. Choose yours and
                            discover which groups may be compatible with your
                            red blood cells.
                        </p>
                    </div>

                    {/* Blood group selector */}
                    <div className="mt-9 grid grid-cols-4 gap-2 sm:grid-cols-8 lg:grid-cols-4 xl:grid-cols-8">
                        {TYPES.map((type) => (
                            <button
                                key={type}
                                onClick={() => setSelected(type)}
                                aria-pressed={selected === type}
                                className={`relative overflow-hidden rounded-xl border py-3 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B42332] ${selected === type
                                        ? "border-[#B42332] text-white"
                                        : "border-[#E7E3DC] bg-white text-[#5B6470] hover:border-[#B42332] hover:text-[#B42332]"
                                    }`}
                            >
                                {selected === type && (
                                    <motion.span
                                        layoutId="redhope-type-pill"
                                        className="absolute inset-0 rounded-xl bg-[#B42332]"
                                        transition={{
                                            type: "spring",
                                            stiffness: 300,
                                            damping: 26,
                                        }}
                                    />
                                )}

                                <span className="relative">
                                    {showType(type)}
                                </span>
                            </button>
                        ))}
                    </div>

                    {/* Changing description */}
                    <AnimatePresence mode="wait">
                        <motion.p
                            key={selected}
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 10 }
                            }
                            animate={{ opacity: 1, y: 0 }}
                            exit={
                                shouldReduceMotion
                                    ? {}
                                    : { opacity: 0, y: -10 }
                            }
                            transition={{ duration: 0.25 }}
                            className="display-font mt-8 max-w-lg text-xl leading-relaxed text-[#292524] italic sm:text-2xl"
                        >
                            {FACTS[selected]}
                        </motion.p>
                    </AnimatePresence>

                    {/* Compatibility lists */}
                    <div className="mt-9 grid gap-7 sm:grid-cols-2">
                        <CompatibilityList
                            title="Can give to"
                            types={DONATE[selected].filter(
                                (type) => type !== selected
                            )}
                            color="crimson"
                        />

                        <CompatibilityList
                            title="Can receive from"
                            types={RECEIVE[selected].filter(
                                (type) => type !== selected
                            )}
                            color="sand"
                        />
                    </div>

                    <p className="mt-8 border-l-2 border-[#F4C6CB] pl-4 text-xs leading-6 text-[#7A746D]">
                        This visual shows simplified red blood cell compatibility.
                        Actual transfusions require blood typing, crossmatching,
                        and assessment by qualified medical professionals.
                    </p>
                </div>
            </div>
        </section>
    );
}

function CompatibilityList({
    title,
    types,
    color,
}: {
    title: string;
    types: BloodType[];
    color: "crimson" | "sand";
}) {
    return (
        <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold tracking-wider text-[#5B6470] uppercase">
                <span
                    className={`h-2 w-2 rounded-full ${color === "crimson"
                            ? "bg-[#B42332]"
                            : "bg-[#B58B65]"
                        }`}
                />
                {title}
            </p>

            <div className="flex min-h-10 flex-wrap gap-2">
                {types.length === 0 ? (
                    <span className="text-sm text-[#8B8580]">
                        Only the same blood group
                    </span>
                ) : (
                    types.map((type, index) => (
                        <motion.span
                            key={type}
                            initial={{
                                opacity: 0,
                                scale: 0.7,
                            }}
                            animate={{
                                opacity: 1,
                                scale: 1,
                            }}
                            transition={{
                                delay: index * 0.045,
                                type: "spring",
                                stiffness: 300,
                                damping: 20,
                            }}
                            className={`rounded-full border px-3 py-1 font-semibold ${color === "crimson"
                                    ? "border-[#F4C6CB] bg-[#FCEDEF] text-[#B42332]"
                                    : "border-[#E7D8C7] bg-[#F3EADF] text-[#806342]"
                                }`}
                        >
                            {showType(type)}
                        </motion.span>
                    ))
                )}
            </div>
        </div>
    );
}
