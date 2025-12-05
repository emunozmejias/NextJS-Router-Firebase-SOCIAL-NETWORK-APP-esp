"use client";

import CreatePostForm from "@/components/CreatePostForm";
import { motion } from "framer-motion";

export default function CreatePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pt-20 pb-24">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <h1 className="text-2xl font-bold text-zinc-100">Create Post</h1>
          <p className="text-zinc-500 text-sm">Share something with the world</p>
        </motion.div>
        
        <CreatePostForm />
      </div>
    </main>
  );
}

