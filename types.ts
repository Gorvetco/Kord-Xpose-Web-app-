
export interface YouTubeVideo {
  id: string;
  title: string;
  thumbnail: string;
  description: string;
}

export interface WordTiming {
  word: string;
  start_ms: number;
  end_ms: number;
}

export interface ChordTiming {
  chord: string;
  start_ms: number;
  end_ms: number;
}

export interface Line {
  words: WordTiming[];
  chords: ChordTiming[];
  start_ms: number;
  end_ms: number;
}

export interface SongAnalysis {
  title: string;
  artist: string;
  lines: Line[];
  key: string;
}

export enum AppState {
  IDLE = 'IDLE',
  SEARCHING = 'SEARCHING',
  SELECTING = 'SELECTING',
  ANALYZING = 'ANALYZING',
  PLAYING = 'PLAYING'
}
