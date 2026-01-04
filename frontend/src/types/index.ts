// User Types
export interface User {
  _id?: string;
  id?: string;
  email: string;
  username: string;
  bio?: string;
  profilePicture?: string;
  isAdmin: boolean;
  communities?: string[];
  notificationSettings?: {
    newDiscussions: boolean;
    newResources: boolean;
  };
  createdAt?: Date;
}

// Community Types
export interface Community {
  _id: string;
  name: string;
  description: string;
  creator: {
    _id: string;
    username: string;
    email: string;
  };
  members: any[];
  isPrivate: boolean;
  invitations?: Array<{
    user: string;
    invitedAt: Date;
  }>;
  createdAt: Date;
}

// Discussion Types
export interface Discussion {
  _id: string;
  title: string;
  content: string;
  author: {
    _id?: string;
    username?: string;
    profilePicture?: string;
  };
  community: {
    _id?: string;
    name?: string;
  };
  comments: CommentType[];
  createdAt: Date;
}

export interface CommentType {
  user: {
    _id?: string;
    username?: string;
    profilePicture?: string;
  };
  content: string;
  createdAt: Date;
}

// Resource Types
export interface Resource {
  _id: string;
  title: string;
  type: 'article' | 'video' | 'link' | 'other';
  link: string;
  description?: string;
  author: {
    _id?: string;
    username?: string;
    profilePicture?: string;
  };
  community: {
    _id?: string;
    name?: string;
  };
  createdAt: Date;
}

// Notification Types
export interface Notification {
  _id: string;
  user: string;
  type: 'new_discussion' | 'new_resource' | 'new_comment';
  message: string;
  relatedItem?: {
    itemType: 'Discussion' | 'Resource';
    itemId: string;
  };
  community?: {
    _id?: string;
    name?: string;
  };
  isRead: boolean;
  createdAt: Date;
}

// Auth Context Types
export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<AuthResult>;
  signup: (email: string, password: string) => Promise<AuthResult>;
  logout: () => void;
  updateUser: (userData: Partial<User>) => void;
  isAuthenticated: boolean;
  isAdmin: boolean;
}

export interface AuthResult {
  success: boolean;
  error?: string;
}

// Activity Types
export interface Activity {
  discussions: Discussion[];
  resources: Resource[];
}