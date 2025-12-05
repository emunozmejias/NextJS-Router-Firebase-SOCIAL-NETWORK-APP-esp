"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Image, X, Loader2, Send } from "lucide-react";
import { useAuth } from "@/lib/hooks/useAuth";
import { createPost, uploadPostImage } from "@/lib/firebase/firebaseUtils";
import { motion } from "framer-motion";

export default function CreatePostForm() {
  const { user } = useAuth();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be less than 5MB");
      return;
    }

    setImageFile(file);
    setError(null);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) {
      setError("You must be signed in to post");
      return;
    }

    if (!text.trim() && !imageFile) {
      setError("Please add some text or an image");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      let imageUrl: string | undefined;

      // Upload image if selected
      if (imageFile) {
        imageUrl = await uploadPostImage(imageFile, user.uid);
      }

      // Create post
      await createPost(
        user.uid,
        user.displayName || "Anonymous",
        user.photoURL || "",
        {
          text: text.trim(),
          imageUrl,
        }
      );

      // Navigate to home feed
      router.push("/");
    } catch (err) {
      console.error("Error creating post:", err);
      setError("Failed to create post. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="text-center py-20">
        <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-zinc-800 flex items-center justify-center">
          <span className="text-4xl">🔒</span>
        </div>
        <h3 className="text-xl font-semibold text-zinc-200 mb-2">Sign in to post</h3>
        <p className="text-zinc-500">You need to be signed in to create posts.</p>
      </div>
    );
  }

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      onSubmit={handleSubmit}
      className="bg-zinc-900 rounded-2xl border border-zinc-800 overflow-hidden"
    >
      {/* Header */}
      <div className="p-4 border-b border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 p-0.5">
            <img
              src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
              alt={user.displayName || "You"}
              className="w-full h-full rounded-full object-cover bg-zinc-800"
            />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-100">{user.displayName || "Anonymous"}</h3>
            <p className="text-xs text-zinc-500">Creating a new post</p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What's on your mind?"
          rows={4}
          className="w-full bg-transparent text-zinc-200 placeholder:text-zinc-500 resize-none focus:outline-none text-lg"
          disabled={isSubmitting}
        />

        {/* Image Preview */}
        {imagePreview && (
          <div className="relative mt-4 rounded-xl overflow-hidden">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full max-h-96 object-cover"
            />
            <button
              type="button"
              onClick={removeImage}
              disabled={isSubmitting}
              className="absolute top-2 right-2 p-2 bg-zinc-900/80 rounded-full text-zinc-200 hover:bg-zinc-800 transition-colors disabled:opacity-50"
            >
              <X size={20} />
            </button>
          </div>
        )}

        {/* Error */}
        {error && (
          <p className="mt-4 text-red-400 text-sm">{error}</p>
        )}
      </div>

      {/* Actions */}
      <div className="p-4 border-t border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
            disabled={isSubmitting}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting}
            className="p-3 text-zinc-400 hover:text-amber-400 hover:bg-zinc-800 rounded-xl transition-colors disabled:opacity-50"
          >
            <Image size={24} />
          </button>
        </div>

        <button
          type="submit"
          disabled={isSubmitting || (!text.trim() && !imageFile)}
          className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 text-zinc-900 rounded-full font-semibold hover:from-amber-400 hover:to-orange-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Posting...
            </>
          ) : (
            <>
              <Send size={18} />
              Post
            </>
          )}
        </button>
      </div>
    </motion.form>
  );
}

