// User profile type
export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  photoURL: string;
  bio: string;
  createdAt: Date;
}

// Comment type
export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text: string;
  createdAt: Date;
}

// Post type
export interface Post {
  id: string;
  userId: string;
  userName: string;
  userPhoto: string;
  text: string;
  imageUrl?: string;
  likes: string[]; // Array of user IDs who liked
  comments: Comment[];
  createdAt: Date;
}

// For creating new posts
export interface CreatePostData {
  text: string;
  imageUrl?: string;
}

// For updating user profile
export interface UpdateProfileData {
  displayName?: string;
  bio?: string;
  photoURL?: string;
}

