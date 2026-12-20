"use client";

import { useState } from "react";

export default function Contact() {
    const [contactMessage, setContactMessage] = useState("");

    const handleContact = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setContactMessage(
            "Thank you! Contact message delivery will be connected in the next phase."
        );
    };

    return (
        <section className="bg-[#F8F7F4] py-20">
            <div className="section-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
                <div>
                    <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                        We are here for you
                    </p>

                    <h2 className="section-title">Contact us</h2>

                    <p className="mt-5 max-w-md leading-7 text-[#5B6470]">
                        Have a question, suggestion, or want to work with us? We'd love to
                        hear from you.
                    </p>

                    <div className="mt-9 space-y-6">
                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">Call us</p>
                            <a
                                href="tel:+8801700000000"
                                className="mt-1 block text-2xl font-bold text-[#B42332]"
                            >
                                +880 1700-000000
                            </a>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">Email</p>
                            <p className="mt-1 font-bold text-[#292524]">
                                hello@redhope.org
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">Location</p>
                            <p className="mt-1 font-bold text-[#292524]">Bangladesh</p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#E7E3DC] bg-white p-6 shadow-sm sm:p-9">
                    <h3 className="text-xl font-bold text-[#292524]">
                        Send us a message
                    </h3>

                    <p className="mt-2 text-sm text-[#5B6470]">
                        Fill in the form and tell us how we can help.
                    </p>

                    <form onSubmit={handleContact} className="mt-7 space-y-5">
                        <div className="grid gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Your name
                                </label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Enter your name"
                                    className="form-input"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">
                                    Email address
                                </label>
                                <input
                                    type="email"
                                    required
                                    placeholder="you@example.com"
                                    className="form-input"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold">
                                Your message
                            </label>
                            <textarea
                                required
                                minLength={10}
                                rows={5}
                                placeholder="How can we help you?"
                                className="form-input resize-none"
                            />
                        </div>

                        {contactMessage && (
                            <p className="rounded-lg bg-[#FCEDEF] p-3 text-sm text-[#B42332]">
                                {contactMessage}
                            </p>
                        )}

                        <button type="submit" className="primary-btn">
                            Send Message →
                        </button>
                    </form>
                </div>
            </div>
        </section>
    );
}