"use client";

import { useState, useEffect, useCallback } from "react";
import { Post } from "@/lib/types";
import { getAllPosts, getUserPosts } from "@/lib/firebase/firebaseUtils";
import PostCard from "./PostCard";
import { Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface PostFeedProps {
  userId?: string; // If provided, show only this user's posts
}

export default function PostFeed({ userId }: PostFeedProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      setError(null);
      const fetchedPosts = userId 
        ? await getUserPosts(userId)
        : await getAllPosts();
      setPosts(fetchedPosts);
    } catch (err) {
      console.error("Error fetching posts:", err);
      setError("Failed to load posts. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  const handlePostUpdate = () => {
    fetchPosts();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400 mb-4">{error}</p>
        <button
          onClick={fetchPosts}
          className="px-4 py-2 bg-amber-500 text-zinc-900 rounded-lg font-medium hover:bg-amber-400 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-center py-20"
      >
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-zinc-800 flex items-center justify-center">
          <span className="text-4xl">📝</span>
        </div>
        <h3 className="text-xl font-semibold text-zinc-200 mb-2">No posts yet</h3>
        <p className="text-zinc-500">
          {userId ? "This user hasn't posted anything yet." : "Be the first to share something!"}
        </p>
      </motion.div>
    );
  }

  return (
    <div className="space-y-4">
      {posts.map((post, index) => (
        <motion.div
          key={post.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <PostCard post={post} onPostUpdate={handlePostUpdate} />
        </motion.div>
      ))}
    </div>
  );
}

