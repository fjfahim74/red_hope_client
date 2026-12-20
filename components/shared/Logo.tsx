import Link from "next/link";

export default function Logo() {
    return (
        <Link href="/" className="flex items-center gap-2">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#B42332] text-xl text-white">
                ♥
            </span>

            <span className="display-font text-2xl font-bold text-[#292524]">
                RedHope
            </span>
        </Link>
    );
}