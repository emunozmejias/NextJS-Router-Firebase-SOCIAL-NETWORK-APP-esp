import { auth, db, storage } from "./firebase";
import {
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
} from "firebase/auth";
import {
  collection,
  addDoc,
  getDocs,
  getDoc,
  doc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  arrayUnion,
  arrayRemove,
  setDoc,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { Post, Comment, UserProfile, CreatePostData, UpdateProfileData } from "../types";

// Auth functions
export const logoutUser = () => signOut(auth);

export const signInWithGoogle = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    return result.user;
  } catch (error) {
    console.error("Error signing in with Google", error);
    throw error;
  }
};

// User Profile functions
export const createOrUpdateUserProfile = async (userId: string, data: Partial<UserProfile>) => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    // Only update non-destructive fields
    const updateData: Record<string, unknown> = {};
    if (data.displayName) updateData.displayName = data.displayName;
    if (data.photoURL) updateData.photoURL = data.photoURL;
    if (data.bio !== undefined) updateData.bio = data.bio;
    if (Object.keys(updateData).length > 0) {
      await updateDoc(userRef, updateData);
    }
  } else {
    await setDoc(userRef, {
      ...data,
      createdAt: serverTimestamp(),
    });
  }
};

export const getUserProfile = async (userId: string): Promise<UserProfile | null> => {
  const userRef = doc(db, "users", userId);
  const userSnap = await getDoc(userRef);
  
  if (userSnap.exists()) {
    const data = userSnap.data();
    return {
      ...data,
      uid: userId,
      createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
    } as UserProfile;
  }
  return null;
};

export const updateUserProfile = async (userId: string, data: UpdateProfileData) => {
  const userRef = doc(db, "users", userId);
  await updateDoc(userRef, data);
};

// Helper to convert Firestore doc to Post
const docToPost = (docSnapshot: { id: string; data: () => Record<string, unknown> }): Post => {
  const data = docSnapshot.data();
  return {
    id: docSnapshot.id,
    userId: data.userId as string,
    userName: data.userName as string,
    userPhoto: data.userPhoto as string,
    text: data.text as string,
    imageUrl: data.imageUrl as string | undefined,
    likes: (data.likes as string[]) || [],
    comments: ((data.comments as Record<string, unknown>[]) || []).map((comment) => ({
      ...comment,
      createdAt: comment.createdAt instanceof Timestamp 
        ? (comment.createdAt as Timestamp).toDate() 
        : new Date(comment.createdAt as string || Date.now()),
    })) as Comment[],
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate() : new Date(),
  };
};

// Post functions
export const createPost = async (
  userId: string,
  userName: string,
  userPhoto: string,
  postData: CreatePostData
): Promise<string> => {
  const postRef = await addDoc(collection(db, "posts"), {
    userId,
    userName,
    userPhoto,
    text: postData.text,
    imageUrl: postData.imageUrl || null,
    likes: [],
    comments: [],
    createdAt: serverTimestamp(),
  });
  return postRef.id;
};

export const getAllPosts = async (): Promise<Post[]> => {
  const postsQuery = query(collection(db, "posts"), orderBy("createdAt", "desc"));
  const querySnapshot = await getDocs(postsQuery);
  
  return querySnapshot.docs.map((doc) => docToPost({ id: doc.id, data: () => doc.data() }));
};

export const getUserPosts = async (userId: string): Promise<Post[]> => {
  // Query without orderBy to avoid needing a composite index
  // Then sort client-side
  const postsQuery = query(
    collection(db, "posts"),
    where("userId", "==", userId)
  );
  const querySnapshot = await getDocs(postsQuery);
  
  const posts = querySnapshot.docs.map((doc) => docToPost({ id: doc.id, data: () => doc.data() }));
  
  // Sort by createdAt descending (newest first)
  return posts.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
};

export const deletePost = async (postId: string) => {
  await deleteDoc(doc(db, "posts", postId));
};

// Like functions
export const likePost = async (postId: string, userId: string) => {
  const postRef = doc(db, "posts", postId);
  await updateDoc(postRef, {
    likes: arrayUnion(userId),
  });
};

export const unlikePost = async (postId: string, userId: string) => {
  const postRef = doc(db, "posts", postId);
  await updateDoc(postRef, {
    likes: arrayRemove(userId),
  });
};

// Comment functions
export const addComment = async (
  postId: string,
  userId: string,
  userName: string,
  userPhoto: string,
  text: string
) => {
  const postRef = doc(db, "posts", postId);
  const comment = {
    id: `${Date.now()}-${userId}`,
    userId,
    userName,
    userPhoto,
    text,
    createdAt: new Date().toISOString(),
  };
  
  await updateDoc(postRef, {
    comments: arrayUnion(comment),
  });
  
  return comment;
};

// Storage functions
export const uploadFile = async (file: File, path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return getDownloadURL(storageRef);
};

export const uploadPostImage = async (file: File, userId: string): Promise<string> => {
  const fileName = `posts/${userId}/${Date.now()}-${file.name}`;
  return uploadFile(file, fileName);
};

export const uploadProfileImage = async (file: File, userId: string): Promise<string> => {
  const fileName = `profiles/${userId}/${Date.now()}-${file.name}`;
  return uploadFile(file, fileName);
};
