
"use client";

import { useState } from "react";
import { Send } from "lucide-react";

type ContactStatus = "idle" | "sending" | "success" | "error";

export default function Contact() {
    const [status, setStatus] = useState<ContactStatus>("idle");
    const [errorMessage, setErrorMessage] = useState("");

    const [form, setForm] = useState({
        name: "",
        email: "",
        message: "",
    });

    const handleChange = (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        setForm({
            ...form,
            [event.target.name]: event.target.value,
        });
    };

    const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        setStatus("sending");
        setErrorMessage("");

        const subject = encodeURIComponent(
            `RedHope Contact Message - ${form.name}`
        );

        const body = encodeURIComponent(
            `Name: ${form.name}\nEmail: ${form.email}\n\nMessage:\n${form.message}`
        );

        const mailto = `mailto:hello@redhope.org?subject=${subject}&body=${body}`;

        try {
            window.location.href = mailto;
            setStatus("success");
        } catch {
            setStatus("error");
            setErrorMessage(
                "Unable to open your email application. Please email hello@redhope.org directly."
            );
        }
    };

    const handleReset = () => {
        setForm({ name: "", email: "", message: "" });
        setStatus("idle");
        setErrorMessage("");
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
                        Have a question, suggestion, or want to work with us?
                        We'd love to hear from you.
                    </p>

                    <div className="mt-9 space-y-6">
                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">
                                Call us
                            </p>
                            <a
                                href="tel:+8801700000000"
                                className="mt-1 block text-2xl font-bold text-[#B42332]"
                            >
                                +880 1700-000000
                            </a>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">
                                Email
                            </p>
                            <p className="mt-1 font-bold text-[#292524]">
                                hello@redhope.org
                            </p>
                        </div>

                        <div>
                            <p className="text-sm font-semibold text-[#5B6470]">
                                Location
                            </p>
                            <p className="mt-1 font-bold text-[#292524]">
                                Bangladesh
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#E7E3DC] bg-white p-6 shadow-sm sm:p-9">
                    {status === "success" ? (
                        <div className="flex min-h-[350px] flex-col items-center justify-center text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-700">
                                ✓
                            </div>

                            <h3 className="mt-5 text-xl font-bold text-[#292524]">
                                Your email app should be open!
                            </h3>

                            <p className="mt-3 max-w-sm text-sm leading-6 text-[#5B6470]">
                                Your message is prepared. Send it from your email
                                application to complete delivery.
                            </p>

                            <button
                                onClick={handleReset}
                                className="mt-6 font-semibold text-[#B42332] hover:underline"
                            >
                                Send another message
                            </button>
                        </div>
                    ) : (
                        <>
                            <h3 className="text-xl font-bold text-[#292524]">
                                Send us a message
                            </h3>

                            <p className="mt-2 text-sm text-[#5B6470]">
                                Fill in the form and tell us how we can help.
                            </p>

                            {status === "error" && (
                                <p
                                    role="alert"
                                    className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-700"
                                >
                                    {errorMessage}
                                </p>
                            )}

                            <form
                                onSubmit={handleSubmit}
                                className="mt-7 space-y-5"
                            >
                                <fieldset
                                    disabled={status === "sending"}
                                    className="space-y-5 disabled:opacity-60"
                                >
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label
                                                htmlFor="contact-name"
                                                className="mb-2 block text-sm font-semibold"
                                            >
                                                Your name
                                            </label>

                                            <input
                                                id="contact-name"
                                                name="name"
                                                type="text"
                                                required
                                                value={form.name}
                                                onChange={handleChange}
                                                placeholder="Enter your name"
                                                className="form-input"
                                            />
                                        </div>

                                        <div>
                                            <label
                                                htmlFor="contact-email"
                                                className="mb-2 block text-sm font-semibold"
                                            >
                                                Email address
                                            </label>

                                            <input
                                                id="contact-email"
                                                name="email"
                                                type="email"
                                                required
                                                value={form.email}
                                                onChange={handleChange}
                                                placeholder="you@example.com"
                                                className="form-input"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="contact-message"
                                            className="mb-2 block text-sm font-semibold"
                                        >
                                            Your message
                                        </label>

                                        <textarea
                                            id="contact-message"
                                            name="message"
                                            required
                                            minLength={10}
                                            rows={5}
                                            value={form.message}
                                            onChange={handleChange}
                                            placeholder="How can we help you?"
                                            className="form-input resize-none"
                                        />
                                    </div>
                                </fieldset>

                                <button
                                    type="submit"
                                    disabled={status === "sending"}
                                    className="primary-btn disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {status === "sending" ? (
                                        "Preparing..."
                                    ) : (
                                        <>
                                            Send Message
                                            <Send className="ml-2 h-4 w-4" />
                                        </>
                                    )}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
