
import type { ReactNode } from "react";
import Navbar from "@/components/shared/Navbar";
import Footer from "@/components/shared/Footer";

export default function PublicLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <div className="min-h-screen pb-20">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
        </div>
    );
}
