"use client";

import { useState } from "react";
import { Heart, MessageCircle, Trash2, Send } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Post } from "@/lib/types";
import { useAuth } from "@/lib/hooks/useAuth";
import { likePost, unlikePost, addComment, deletePost } from "@/lib/firebase/firebaseUtils";
import { motion, AnimatePresence } from "framer-motion";

interface PostCardProps {
  post: Post;
  onPostUpdate: () => void;
}

export default function PostCard({ post, onPostUpdate }: PostCardProps) {
  const { user } = useAuth();
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText] = useState("");
  const [isLiking, setIsLiking] = useState(false);
  const [isCommenting, setIsCommenting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isLiked = user ? post.likes.includes(user.uid) : false;
  const isOwner = user?.uid === post.userId;

  const handleLike = async () => {
    if (!user || isLiking) return;
    setIsLiking(true);
    try {
      if (isLiked) {
        await unlikePost(post.id, user.uid);
      } else {
        await likePost(post.id, user.uid);
      }
      onPostUpdate();
    } catch (error) {
      console.error("Error toggling like:", error);
    } finally {
      setIsLiking(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !commentText.trim() || isCommenting) return;
    
    setIsCommenting(true);
    try {
      await addComment(
        post.id,
        user.uid,
        user.displayName || "Anonymous",
        user.photoURL || "",
        commentText.trim()
      );
      setCommentText("");
      onPostUpdate();
    } catch (error) {
      console.error("Error adding comment:", error);
    } finally {
      setIsCommenting(false);
    }
  };

  const handleDelete = async () => {
    if (!isOwner || isDeleting) return;
    if (!confirm("Are you sure you want to delete this post?")) return;
    
    setIsDeleting(true);
    try {
      await deletePost(post.id);
      onPostUpdate();
    } catch (error) {
      console.error("Error deleting post:", error);
      setIsDeleting(false);
    }
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800"
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 p-0.5">
            <img
              src={post.userPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${post.userId}`}
              alt={post.userName}
              className="w-full h-full rounded-full object-cover bg-zinc-800"
            />
          </div>
          <div>
            <h3 className="font-semibold text-zinc-100">{post.userName}</h3>
            <p className="text-xs text-zinc-500">
              {formatDistanceToNow(post.createdAt, { addSuffix: true })}
            </p>
          </div>
        </div>
        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={isDeleting}
            className="p-2 text-zinc-500 hover:text-red-400 transition-colors disabled:opacity-50"
          >
            <Trash2 size={18} />
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        <p className="text-zinc-200 whitespace-pre-wrap">{post.text}</p>
      </div>

      {/* Image */}
      {post.imageUrl && (
        <div className="relative aspect-square max-h-[500px] overflow-hidden">
          <img
            src={post.imageUrl}
            alt="Post image"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Actions */}
      <div className="p-4 flex items-center gap-6">
        <button
          onClick={handleLike}
          disabled={!user || isLiking}
          className="flex items-center gap-2 group disabled:opacity-50"
        >
          <motion.div
            whileTap={{ scale: 0.8 }}
            className={`p-2 rounded-full transition-colors ${
              isLiked
                ? "text-red-500"
                : "text-zinc-400 group-hover:text-red-400"
            }`}
          >
            <Heart size={22} fill={isLiked ? "currentColor" : "none"} />
          </motion.div>
          <span className={`text-sm font-medium ${isLiked ? "text-red-500" : "text-zinc-400"}`}>
            {post.likes.length}
          </span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center gap-2 group"
        >
          <div className="p-2 rounded-full text-zinc-400 group-hover:text-amber-400 transition-colors">
            <MessageCircle size={22} />
          </div>
          <span className="text-sm font-medium text-zinc-400">
            {post.comments.length}
          </span>
        </button>
      </div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-zinc-800 overflow-hidden"
          >
            {/* Comment List */}
            <div className="max-h-60 overflow-y-auto">
              {post.comments.length === 0 ? (
                <p className="p-4 text-center text-zinc-500 text-sm">
                  No comments yet. Be the first!
                </p>
              ) : (
                post.comments.map((comment) => (
                  <div key={comment.id} className="p-4 border-b border-zinc-800/50 last:border-0">
                    <div className="flex items-start gap-3">
                      <img
                        src={comment.userPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${comment.userId}`}
                        alt={comment.userName}
                        className="w-8 h-8 rounded-full object-cover bg-zinc-800"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-baseline gap-2">
                          <span className="font-medium text-sm text-zinc-200">
                            {comment.userName}
                          </span>
                          <span className="text-xs text-zinc-600">
                            {formatDistanceToNow(comment.createdAt, { addSuffix: true })}
                          </span>
                        </div>
                        <p className="text-sm text-zinc-400 mt-1">{comment.text}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Comment Input */}
            {user && (
              <form onSubmit={handleComment} className="p-4 bg-zinc-950/50">
                <div className="flex items-center gap-3">
                  <img
                    src={user.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.uid}`}
                    alt="You"
                    className="w-8 h-8 rounded-full object-cover bg-zinc-800"
                  />
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={commentText}
                      onChange={(e) => setCommentText(e.target.value)}
                      placeholder="Add a comment..."
                      className="w-full bg-zinc-800 border border-zinc-700 rounded-full px-4 py-2 pr-12 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-500/50"
                    />
                    <button
                      type="submit"
                      disabled={!commentText.trim() || isCommenting}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-amber-400 disabled:text-zinc-600 disabled:cursor-not-allowed transition-colors"
                    >
                      <Send size={18} />
                    </button>
                  </div>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </motion.article>
  );
}

