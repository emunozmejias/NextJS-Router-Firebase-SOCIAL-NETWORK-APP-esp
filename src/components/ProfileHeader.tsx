"use client";

import { useState } from "react";
import { UserProfile, UpdateProfileData } from "@/lib/types";
import { updateUserProfile, uploadProfileImage } from "@/lib/firebase/firebaseUtils";
import { Camera, Edit3, Check, X, Loader2 } from "lucide-react";
import { motion } from "framer-motion";

interface ProfileHeaderProps {
  profile: UserProfile;
  isOwnProfile: boolean;
  postCount: number;
  onProfileUpdate: () => void;
}

export default function ProfileHeader({
  profile,
  isOwnProfile,
  postCount,
  onProfileUpdate,
}: ProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<UpdateProfileData>({
    displayName: profile.displayName,
    bio: profile.bio,
  });
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const imageUrl = await uploadProfileImage(file, profile.uid);
      await updateUserProfile(profile.uid, { photoURL: imageUrl });
      onProfileUpdate();
    } catch (error) {
      console.error("Error uploading profile image:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await updateUserProfile(profile.uid, editData);
      setIsEditing(false);
      onProfileUpdate();
    } catch (error) {
      console.error("Error updating profile:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      displayName: profile.displayName,
      bio: profile.bio,
    });
    setIsEditing(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-b from-zinc-800 to-zinc-900 rounded-2xl overflow-hidden border border-zinc-800"
    >
      {/* Cover gradient */}
      <div className="h-24 bg-gradient-to-r from-amber-500/20 via-orange-500/20 to-red-500/20" />

      <div className="px-6 pb-6">
        {/* Avatar */}
        <div className="relative -mt-12 mb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 p-1">
            <img
              src={profile.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${profile.uid}`}
              alt={profile.displayName}
              className="w-full h-full rounded-full object-cover bg-zinc-800"
            />
          </div>
          {isOwnProfile && (
            <label className="absolute bottom-0 right-0 p-2 bg-amber-500 rounded-full cursor-pointer hover:bg-amber-400 transition-colors">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
                disabled={isUploading}
              />
              {isUploading ? (
                <Loader2 size={16} className="text-zinc-900 animate-spin" />
              ) : (
                <Camera size={16} className="text-zinc-900" />
              )}
            </label>
          )}
        </div>

        {/* Profile Info */}
        {isEditing ? (
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Display Name</label>
              <input
                type="text"
                value={editData.displayName || ""}
                onChange={(e) => setEditData({ ...editData, displayName: e.target.value })}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-200 focus:outline-none focus:border-amber-500/50"
              />
            </div>
            <div>
              <label className="block text-sm text-zinc-400 mb-1">Bio</label>
              <textarea
                value={editData.bio || ""}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
                rows={3}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-4 py-2 text-zinc-200 focus:outline-none focus:border-amber-500/50 resize-none"
                placeholder="Tell us about yourself..."
              />
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-zinc-900 rounded-lg font-medium hover:bg-amber-400 transition-colors disabled:opacity-50"
              >
                {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                Save
              </button>
              <button
                onClick={handleCancel}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-700 text-zinc-200 rounded-lg font-medium hover:bg-zinc-600 transition-colors disabled:opacity-50"
              >
                <X size={16} />
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex items-start justify-between mb-2">
              <div>
                <h1 className="text-2xl font-bold text-zinc-100">{profile.displayName}</h1>
                <p className="text-zinc-500 text-sm">{profile.email}</p>
              </div>
              {isOwnProfile && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-2 text-zinc-400 hover:text-amber-400 transition-colors"
                >
                  <Edit3 size={20} />
                </button>
              )}
            </div>

            {profile.bio && (
              <p className="text-zinc-300 mb-4">{profile.bio}</p>
            )}

            <div className="flex gap-6 pt-4 border-t border-zinc-800">
              <div className="text-center">
                <p className="text-2xl font-bold text-zinc-100">{postCount}</p>
                <p className="text-sm text-zinc-500">Posts</p>
              </div>
            </div>
          </>
        )}
      </div>
    </motion.div>
  );
}

