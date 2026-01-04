import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

// // User Types
// export interface User {
//   id: string;
//   email: string;
//   username: string;
//   bio?: string;
//   profilePicture?: string;
//   isAdmin: boolean;
//   communities?: string[];
//   notificationSettings?: {
//     newDiscussions: boolean;
//     newResources: boolean;
//   };
//   createdAt?: Date;
// }

// // Community Types
// export interface Community {
//   _id: string;
//   name: string;
//   description: string;
//   creator: User;
//   members: User[];
//   isPrivate: boolean;
//   invitations?: Array<{
//     user: string;
//     invitedAt: Date;
//   }>;
//   createdAt: Date;
// }

// // Discussion Types
// export interface Discussion {
//   _id: string;
//   title: string;
//   content: string;
//   author: User;
//   community: Community;
//   comments: Comment[];
//   createdAt: Date;
// }

// export interface Comment {
//   user: User;
//   content: string;
//   createdAt: Date;
// }

// // Resource Types
// export interface Resource {
//   _id: string;
//   title: string;
//   type: 'article' | 'video' | 'link' | 'other';
//   link: string;
//   description?: string;
//   author: User;
//   community: Community;
//   createdAt: Date;
// }

// // Notification Types
// export interface Notification {
//   _id: string;
//   user: string;
//   type: 'new_discussion' | 'new_resource' | 'new_comment';
//   message: string;
//   relatedItem?: {
//     itemType: 'Discussion' | 'Resource';
//     itemId: string;
//   };
//   community?: Community;
//   isRead: boolean;
//   createdAt: Date;
// }

// // Auth Context Types
// export interface AuthContextType {
//   user: User | null;
//   login: (email: string, password: string) => Promise<AuthResult>;
//   signup: (email: string, password: string) => Promise<AuthResult>;
//   logout: () => void;
//   updateUser: (userData: Partial<User>) => void;
//   isAuthenticated: boolean;
//   isAdmin: boolean;
// }

// export interface AuthResult {
//   success: boolean;
//   error?: string;
// }

// // API Response Types
// export interface ApiResponse<T> {
//   data: T;
//   message?: string;
//   error?: string;
// }