

export type SentimentType = 'Positive' | 'Neutral' | 'Negative' | 'Mixed';

export interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  password: string; // In a real app, never store plain text passwords
  reason?: string;
}

export interface CardData {
  id: string;
  title: string;
  description: string;
  actors: string[];
  touchpoints: string[];
  sentiment: string; // Changed from Sentiment enum
  emoji: string; // Added emoji
  media?: string[];
  lane?: string; // For Service Blueprint mapping
  observations?: string; // New field for user quotes/observations
  insight?: string; // Persisted AI insight
}

export interface StageData {
  id:string;
  title: string;
  color: string;
  cardIds: string[];
  insight?: string; // Persisted AI insight
}

export interface JourneyData {
  id?: string; // Added ID for project management
  title: string;
  lastEdited?: string; // Metadata for home screen
  thumbnail?: string; // Metadata for home screen
  stages: StageData[];
  cards: { [key: string]: CardData };
}

export interface InvitedUser {
  email: string;
  role: 'viewer' | 'editor';
}

export interface ShareConfig {
  accessLevel: 'restricted' | 'public'; // 'Somente convidados' vs 'Qualquer pessoa'
  permission: 'viewer' | 'editor'; // Default permission for public link
  passwordProtected: boolean;
  password?: string;
  invitedEmails?: InvitedUser[]; // List of explicitly invited emails with roles
}

export interface ProjectSummary {
  id: string;
  ownerId: string; // Link project to specific user
  title: string;
  lastEdited: string;
  thumbnailGradient: string; // Placeholder for visual preview
  isShared?: boolean; // Legacy flag, can be derived from shareConfig in real app
  shareConfig?: ShareConfig; // New detailed sharing config
  isDeleted?: boolean;
  deletedAt?: string;
  deletedBy?: string;
}

export interface CardConfig {
  showDescription: boolean;
  showActors: boolean;
  showSentiment: boolean;
  showTouchpoints: boolean;
  showMedia: boolean;
  showBlueprintLane: boolean;
  showObservations: boolean;
}

export type AiActionType = 'insight' | 'enhance' | 'compare';

export type ModalType = 
  | 'CREATE_STAGE'
  | 'EDIT_CARD'
  | 'CONFIG_CARDS'
  | 'EXPORT'
  | 'CONFIRM_DELETE'
  | 'AI_ACTION'
  | 'SHARE_PROJECT'
  | null;