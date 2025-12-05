"use client";

import Link from "next/link";
import AuthButton from "./AuthButton";

export default function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 bg-zinc-950/80 backdrop-blur-lg border-b border-zinc-800 z-50">
      <div className="max-w-lg mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
            <span className="text-lg">🔥</span>
          </div>
          <span className="font-bold text-lg bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
            Blaze
          </span>
        </Link>
        <AuthButton />
      </div>
    </header>
  );
}

