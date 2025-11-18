

export type SentimentType = 'Positive' | 'Neutral' | 'Negative' | 'Mixed';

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
}

export interface StageData {
  id:string;
  title: string;
  color: string;
  cardIds: string[];
}

export interface JourneyData {
  title: string;
  stages: StageData[];
  cards: { [key: string]: CardData };
}

export interface CardConfig {
  showDescription: boolean;
  showActors: boolean;
  showSentiment: boolean;
  showTouchpoints: boolean;
  showMedia: boolean;
  showBlueprintLane: boolean;
}

export type AiActionType = 'insight' | 'enhance' | 'compare';

export type ModalType = 
  | 'CREATE_STAGE'
  | 'EDIT_CARD'
  | 'CONFIG_CARDS'
  | 'EXPORT'
  | 'CONFIRM_DELETE'
  | 'AI_ACTION'
  | null;