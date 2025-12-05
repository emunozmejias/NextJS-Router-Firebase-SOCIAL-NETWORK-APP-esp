"use client";

import { useAuth } from "@/lib/hooks/useAuth";
import { LogIn, LogOut, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

export default function AuthButton() {
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  if (loading) {
    return (
      <div className="p-2">
        <Loader2 className="w-5 h-5 text-zinc-400 animate-spin" />
      </div>
    );
  }

  if (user) {
    return (
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        onClick={signOut}
        className="flex items-center gap-2 px-3 py-2 text-zinc-400 hover:text-zinc-200 transition-colors"
      >
        <LogOut size={18} />
        <span className="text-sm font-medium">Sign Out</span>
      </motion.button>
    );
  }

  return (
    <motion.button
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={signInWithGoogle}
      className="flex items-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-full transition-colors"
    >
      <img
        src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
        alt="Google"
        className="w-4 h-4"
      />
      <span className="text-sm font-medium text-zinc-200">Sign In</span>
    </motion.button>
  );
}

