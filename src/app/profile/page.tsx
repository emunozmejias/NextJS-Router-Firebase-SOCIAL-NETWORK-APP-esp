"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/lib/hooks/useAuth";
import { getUserProfile, getUserPosts } from "@/lib/firebase/firebaseUtils";
import { UserProfile, Post } from "@/lib/types";
import ProfileHeader from "@/components/ProfileHeader";
import PostCard from "@/components/PostCard";
import { Loader2, LogIn } from "lucide-react";
import { motion } from "framer-motion";

export default function ProfilePage() {
  const { user, loading: authLoading, signInWithGoogle } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchProfileData = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const [userProfile, userPosts] = await Promise.all([
        getUserProfile(user.uid),
        getUserPosts(user.uid),
      ]);

      // If no profile exists, create a basic one from auth data
      if (!userProfile) {
        setProfile({
          uid: user.uid,
          displayName: user.displayName || "Anonymous",
          email: user.email || "",
          photoURL: user.photoURL || "",
          bio: "",
          createdAt: new Date(),
        });
      } else {
        setProfile(userProfile);
      }

      setPosts(userPosts);
    } catch (error) {
      console.error("Error fetching profile:", error);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchProfileData();
  }, [fetchProfileData]);

  const handleProfileUpdate = () => {
    fetchProfileData();
  };

  const handlePostUpdate = () => {
    if (user) {
      getUserPosts(user.uid).then(setPosts);
    }
  };

  if (authLoading || loading) {
    return (
      <main className="min-h-screen bg-zinc-950">
        <div className="flex items-center justify-center pt-32">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-zinc-950">
        <div className="max-w-lg mx-auto px-4 pt-32 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 flex items-center justify-center">
              <span className="text-5xl">👤</span>
            </div>
            <h2 className="text-2xl font-bold text-zinc-100 mb-2">
              Welcome to Blaze
            </h2>
            <p className="text-zinc-500 mb-8">
              Sign in to view your profile and start sharing
            </p>
            <button
              onClick={signInWithGoogle}
              className="inline-flex items-center gap-3 px-6 py-3 bg-zinc-800 hover:bg-zinc-700 rounded-full transition-colors"
            >
              <img
                src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
                alt="Google"
                className="w-5 h-5"
              />
              <span className="font-medium text-zinc-200">Continue with Google</span>
            </button>
          </motion.div>
        </div>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="min-h-screen bg-zinc-950">
        <div className="flex items-center justify-center pt-32">
          <p className="text-zinc-500">Profile not found</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950">
      <div className="max-w-lg mx-auto px-4 pt-20 pb-24">
        <ProfileHeader
          profile={profile}
          isOwnProfile={true}
          postCount={posts.length}
          onProfileUpdate={handleProfileUpdate}
        />

        <div className="mt-6">
          <h2 className="text-lg font-semibold text-zinc-100 mb-4">Your Posts</h2>
          {posts.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12 bg-zinc-900 rounded-2xl border border-zinc-800"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-zinc-800 flex items-center justify-center">
                <span className="text-2xl">✨</span>
              </div>
              <p className="text-zinc-500">You haven&apos;t posted anything yet</p>
              <p className="text-zinc-600 text-sm mt-1">Share your first post!</p>
            </motion.div>
          ) : (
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
          )}
        </div>
      </div>
    </main>
  );
}

