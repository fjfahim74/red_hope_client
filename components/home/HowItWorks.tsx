
"use client";

import { motion, useReducedMotion } from "framer-motion";

const steps = [
    {
        number: "01",
        title: "Create your profile",
        description: "Join our community and add your blood group and location.",
    },
    {
        number: "02",
        title: "Post or find a request",
        description: "Create a blood request or search for someone who needs help.",
    },
    {
        number: "03",
        title: "Donate and update",
        description: "Connect with someone, donate blood, and make a difference.",
    },
];

export default function HowItWorks() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <section className="relative overflow-hidden bg-white py-24">
            {/* Soft decorative background */}
            <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-40 top-0 h-96 w-96 rounded-full bg-[radial-gradient(circle,rgba(180,35,50,0.07),transparent_70%)]"
            />

            <div className="section-container relative">
                <div className="mx-auto mb-16 max-w-xl text-center">
                    <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                        Simple steps, meaningful impact
                    </p>

                    <h2 className="section-title">How RedHope works</h2>

                    <p className="mt-4 text-[#5B6470]">
                        Helping someone find blood should be simple. We make every step
                        easier.
                    </p>
                </div>

                <div className="relative grid gap-12 md:grid-cols-3 md:gap-8">

                    {/* Mobile vertical connecting line */}
                    <div
                        aria-hidden="true"
                        className="absolute bottom-10 left-[27px] top-7 w-px bg-[#F4C6CB] md:hidden"
                    />

                    {/* Desktop horizontal connecting line */}
                    <div
                        aria-hidden="true"
                        className="absolute left-[16.66%] right-[16.66%] top-7 hidden h-px bg-[#F4C6CB] md:block"
                    />

                    {steps.map((step, index) => (
                        <motion.div
                            key={step.number}
                            className="relative flex gap-6 md:flex-col md:items-center md:text-center"
                            initial={
                                shouldReduceMotion
                                    ? false
                                    : { opacity: 0, y: 25 }
                            }
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.3 }}
                            transition={{
                                duration: 0.55,
                                delay: shouldReduceMotion ? 0 : index * 0.18,
                            }}
                        >
                            {/* Number circle */}
                            <div className="relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#F4C6CB] bg-white display-font text-xl font-bold text-[#B42332] shadow-[0_4px_16px_rgba(180,35,50,0.07)] transition duration-300 hover:border-[#B42332] hover:bg-[#B42332] hover:text-white">
                                {step.number}
                            </div>

                            <div className="pb-2 md:pt-3">
                                <h3 className="text-xl font-bold text-[#292524]">
                                    {step.title}
                                </h3>

                                <p className="mt-3 max-w-sm leading-7 text-[#5B6470]">
                                    {step.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
}
