"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

export default function Home() {
  const router = useRouter();

  const { data: session, isPending } = authClient.useSession();

  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [contactMessage, setContactMessage] = useState("");

  const user = session?.user;

  const handleLogout = async () => {
    await authClient.signOut();
    router.push("/");
    router.refresh();
  };

  const handleContact = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setContactMessage(
      "Thank you! Contact message delivery will be connected in the next phase."
    );
  };

  return (
    <main>
      {/* NAVBAR */}
      <header className="sticky top-0 z-50 border-b border-[#E7E3DC] bg-[#F8F7F4]/95 backdrop-blur">
        <nav className="section-container flex h-[76px] items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B42332] text-xl text-white">
              ♥
            </span>
            <span className="display-font text-2xl font-bold text-[#292524]">
              RedHope
            </span>
          </Link>

          <div className="hidden items-center gap-9 lg:flex">
            <Link href="/" className="font-semibold text-[#B42332]">
              Home
            </Link>

            <Link
              href="/donation-requests"
              className="text-sm font-semibold text-[#292524] hover:text-[#B42332]"
            >
              Donation Requests
            </Link>

            {user && (
              <Link
                href="/funding"
                className="text-sm font-semibold text-[#292524] hover:text-[#B42332]"
              >
                Funding
              </Link>
            )}
          </div>

          <div className="hidden items-center gap-3 lg:flex">
            {isPending ? (
              <div className="h-10 w-24 animate-pulse rounded-lg bg-[#E7E3DC]" />
            ) : user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center gap-2 rounded-full border border-[#E7E3DC] bg-white p-1.5 pr-4"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEDEF] font-bold text-[#B42332]">
                    {user.name?.charAt(0).toUpperCase() || "U"}
                  </span>

                  <span className="max-w-[120px] truncate text-sm font-semibold">
                    {user.name}
                  </span>

                  <span>⌄</span>
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-14 w-48 rounded-xl border border-[#E7E3DC] bg-white p-2 shadow-xl">
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-4 py-3 text-sm hover:bg-[#FCEDEF]"
                    >
                      Dashboard
                    </Link>

                    <Link
                      href="/dashboard/profile"
                      onClick={() => setMenuOpen(false)}
                      className="block rounded-lg px-4 py-3 text-sm hover:bg-[#FCEDEF]"
                    >
                      My Profile
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full rounded-lg px-4 py-3 text-left text-sm text-[#B42332] hover:bg-[#FCEDEF]"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-lg px-5 py-3 text-sm font-bold text-[#292524] hover:bg-[#FCEDEF]"
                >
                  Login
                </Link>

                <Link href="/register" className="primary-btn">
                  Join as Donor
                </Link>
              </>
            )}
          </div>

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[#E7E3DC] text-2xl lg:hidden"
            aria-label="Toggle navigation"
          >
            {mobileOpen ? "×" : "☰"}
          </button>
        </nav>

        {mobileOpen && (
          <div className="border-t border-[#E7E3DC] bg-white p-5 lg:hidden">
            <div className="flex flex-col gap-1">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-3 hover:bg-[#FCEDEF]"
              >
                Home
              </Link>

              <Link
                href="/donation-requests"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-3 hover:bg-[#FCEDEF]"
              >
                Donation Requests
              </Link>

              {user ? (
                <>
                  <Link
                    href="/funding"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-3 hover:bg-[#FCEDEF]"
                  >
                    Funding
                  </Link>

                  <Link
                    href="/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-3 hover:bg-[#FCEDEF]"
                  >
                    Dashboard
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="rounded-lg p-3 text-left text-[#B42332] hover:bg-[#FCEDEF]"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-3 hover:bg-[#FCEDEF]"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="primary-btn mt-2"
                  >
                    Join as Donor
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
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
                <span className="ml-2">→</span>
              </Link>

              <Link href="/search" className="outline-btn">
                Search Donors
              </Link>
            </div>

            <p className="mt-5 text-sm text-[#5B6470]">
              ✓ Free to join <span className="mx-2">·</span> Takes about 2
              minutes
            </p>
          </div>

          {/* HERO VISUAL */}
          <div className="relative mx-auto flex h-[420px] w-full max-w-[480px] items-center justify-center">
            <div className="absolute h-[350px] w-[350px] rounded-full bg-[#FCEDEF] sm:h-[400px] sm:w-[400px]" />

            <div className="relative z-10 flex h-[230px] w-[230px] items-center justify-center rounded-full border-[16px] border-white bg-[#B42332] shadow-[0_25px_70px_rgba(180,35,50,0.2)] sm:h-[270px] sm:w-[270px]">
              <div className="text-center text-white">
                <div className="text-[90px] leading-none">♥</div>
                <p className="display-font mt-3 text-3xl font-bold">
                  Give Life
                </p>
                <p className="mt-1 text-sm text-white/80">
                  Share the gift of hope
                </p>
              </div>
            </div>

            <div className="absolute left-0 top-12 z-20 rounded-2xl border border-[#E7E3DC] bg-white p-4 shadow-lg">
              <p className="display-font text-3xl font-bold text-[#B42332]">
                O+
              </p>
              <p className="text-xs font-semibold text-[#5B6470]">
                Blood group
              </p>
            </div>

            <div className="absolute right-0 bottom-14 z-20 rounded-2xl border border-[#E7E3DC] bg-white p-4 shadow-lg">
              <div className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FCEDEF] text-xl text-[#B42332]">
                  ♥
                </span>
                <div>
                  <p className="text-sm font-bold text-[#292524]">
                    B+ · Savar
                  </p>
                  <p className="text-xs text-[#5B6470]">Needed today</p>
                </div>
              </div>
            </div>

            <div className="absolute right-8 top-5 z-20 flex h-14 w-14 items-center justify-center rounded-full bg-white text-2xl shadow-lg">
              +
            </div>

            <div className="absolute bottom-5 left-10 z-20 flex h-12 w-12 items-center justify-center rounded-full bg-[#B42332] text-xl text-white shadow-lg">
              ♥
            </div>
          </div>
        </div>
      </section>

      {/* NEEDED NOW */}
      <section className="bg-white py-20">
        <div className="section-container">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
                Make a difference today
              </p>

              <h2 className="section-title">Needed now</h2>

              <p className="mt-3 text-[#5B6470]">
                People near you are waiting for a donor.
              </p>
            </div>

            <Link
              href="/donation-requests"
              className="font-bold text-[#B42332] hover:underline"
            >
              View all requests →
            </Link>
          </div>

          {/* Connected to live requests in Phase 3.2 */}
          <div className="rounded-2xl border border-[#F4C6CB] bg-[#FCEDEF]/60 px-6 py-14 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-white text-3xl text-[#B42332]">
              ♥
            </div>

            <h3 className="display-font mt-5 text-2xl font-bold text-[#292524]">
              No urgent requests right now.
            </h3>

            <p className="mt-2 text-[#5B6470]">
              Thank you for being ready. Your willingness to help matters.
            </p>

            <Link href="/register" className="primary-btn mt-6">
              Become a Donor
            </Link>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="bg-[#F8F7F4] py-20">
        <div className="section-container">
          <div className="mx-auto mb-14 max-w-xl text-center">
            <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
              Simple steps, meaningful impact
            </p>

            <h2 className="section-title">How RedHope works</h2>

            <p className="mt-4 text-[#5B6470]">
              Helping someone find blood should be simple. We make every step
              easier.
            </p>
          </div>

          <div className="grid gap-12 md:grid-cols-3">
            {[
              {
                number: "01",
                title: "Create your profile",
                description:
                  "Join our community and add your blood group and location.",
              },
              {
                number: "02",
                title: "Post or find a request",
                description:
                  "Create a blood request or search for someone who needs help.",
              },
              {
                number: "03",
                title: "Donate and update",
                description:
                  "Connect with someone, donate blood, and make a difference.",
              },
            ].map((step) => (
              <div key={step.number} className="relative">
                <p className="display-font text-6xl font-bold text-[#B42332]">
                  {step.number}
                </p>

                <h3 className="mt-4 text-xl font-bold text-[#292524]">
                  {step.title}
                </h3>

                <p className="mt-3 max-w-sm leading-7 text-[#5B6470]">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* QUICK FIND */}
      <section className="bg-[#292524] py-20">
        <div className="section-container text-center">
          <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#F08A93] uppercase">
            Every blood group matters
          </p>

          <h2 className="display-font text-3xl font-bold text-white sm:text-4xl">
            Know the blood group you need?
          </h2>

          <p className="mt-4 text-[#E7E3DC]">
            Choose a blood group and find potential donors.
          </p>

          <div className="mx-auto mt-10 grid max-w-3xl grid-cols-4 gap-3 sm:gap-5">
            {bloodGroups.map((group) => (
              <Link
                key={group}
                href={`/search?bloodGroup=${encodeURIComponent(group)}`}
                className="display-font flex aspect-square items-center justify-center rounded-xl border border-[#F4C6CB] bg-[#FCEDEF] text-2xl font-bold text-[#B42332] transition hover:bg-white sm:aspect-auto sm:h-20 sm:text-3xl"
              >
                {group}
              </Link>
            ))}
          </div>

          <Link href="/search" className="primary-btn mt-9">
            Search Donors →
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="bg-[#F8F7F4] py-20">
        <div className="section-container grid gap-12 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="mb-3 text-sm font-bold tracking-[0.15em] text-[#B42332] uppercase">
              We are here for you
            </p>

            <h2 className="section-title">Contact us</h2>

            <p className="mt-5 max-w-md leading-7 text-[#5B6470]">
              Have a question, suggestion, or want to work with us? We'd love
              to hear from you.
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

      {/* FOOTER */}
      <footer className="bg-[#292524] pt-16 pb-8 text-[#E7E3DC]">
        <div className="section-container">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <Link href="/" className="flex items-center gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B42332] text-xl text-white">
                  ♥
                </span>
                <span className="display-font text-2xl font-bold text-white">
                  RedHope
                </span>
              </Link>

              <p className="mt-5 max-w-xs text-sm leading-7 text-[#BEB8B1]">
                Connecting people who need blood with people willing to give.
                Together, we can make every drop count.
              </p>

              <div className="mt-5 flex gap-3">
                {["f", "𝕏", "◎", "in"].map((social) => (
                  <span
                    key={social}
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 text-sm font-bold text-white"
                  >
                    {social}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <h3 className="mb-5 font-bold text-white">Explore</h3>
              <div className="flex flex-col gap-3 text-sm text-[#BEB8B1]">
                <Link href="/" className="hover:text-[#F08A93]">
                  Home
                </Link>
                <Link
                  href="/donation-requests"
                  className="hover:text-[#F08A93]"
                >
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
                <p>+880 1700-000000</p>
                <p>hello@redhope.org</p>
                <p>Bangladesh</p>
              </div>
            </div>
          </div>

          <div className="mt-14 border-t border-white/15 pt-7 text-center text-sm text-[#BEB8B1]">
            © {new Date().getFullYear()} RedHope — Blood Donation Application.
            All rights reserved.
          </div>
        </div>
      </footer>
    </main>
  );
}