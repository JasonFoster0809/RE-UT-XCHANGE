export type Role = 'user' | 'mod' | 'admin';
export type VerificationStatus = 'unverified' | 'pending' | 'verified' | 'rejected';
export type PostStatus = 'pending_approval' | 'approved' | 'rejected' | 'sold' | 'archived';
export type DealStatus = 'pending' | 'accepted' | 'proof_submitted' | 'completed' | 'disputed' | 'cancelled';

export interface Profile {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  role: Role;
  student_verification_status: VerificationStatus;
  is_banned: boolean;
  ban_reason?: string;
  created_at: string;
}

export interface Post {
  id: string;
  user_id: string;
  title: string;
  description: string;
  price: number;
  category: string;
  condition: 'new' | 'like_new' | 'good' | 'fair' | 'poor';
  images: string[];
  specs: Record<string, string>;
  tags: string[];
  location: string;
  status: PostStatus;
  is_negotiable: boolean;
  reject_reason?: string;
  created_at: string;
  published_at?: string;
  profiles?: Profile; // Joined data
  saved_by_current_user?: boolean; // Virtual field
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  is_deleted: boolean;
  created_at: string;
  profiles?: Profile;
}

export interface Deal {
  id: string;
  post_id: string;
  buyer_id: string;
  seller_id: string;
  status: DealStatus;
  meetup_location: string;
  meetup_time: string;
  proof_before?: string;
  proof_after?: string;
  created_at: string;
  post?: Post;
  buyer?: Profile;
  seller?: Profile;
}

export interface Notification {
  id: string;
  user_id: string;
  type: 'post_status' | 'verification' | 'alert_match' | 'deal_update' | 'chat';
  title: string;
  message: string;
  data: Record<string, any>;
  is_read: boolean;
  created_at: string;
}

export interface ChatConversation {
  id: string;
  post_id: string;
  buyer_id: string;
  seller_id: string;
  last_message_at: string;
  post?: Post;
  other_user?: Profile; // Virtual
}

export interface ChatMessage {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  read_at?: string;
}
