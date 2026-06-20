export interface Track {
  id: number;
  title: string;
  artist: string;
  duration: number;
  size_mb: number;
  encoded_audio: string;
}

export interface User {
  username: string;
}

export interface AppState {
  user: User | null;
  token: string | null;
  tracks: Track[];
  favorites: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  currentTime: number;
}

export type PageType = 'login' | 'register' | 'main' | 'favorites' | 'profile';
