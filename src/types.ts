export type Role = 'user' | 'assistant' | 'system';

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: number;
  image?: string;
  isImageGeneration?: boolean;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

export interface Persona {
  name: string;
  avatar: string;
  tone: 'professional' | 'friendly' | 'creative';
}
