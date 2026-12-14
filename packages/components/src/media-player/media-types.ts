/** Media surface kind. */
export type MediaPlayerKind = 'video' | 'audio';

/** Preload strategy forwarded to the native media element. */
export type MediaPreload = 'none' | 'metadata' | 'auto';

/** One text track rendered as a native `<track>`. */
export interface MediaTrack {
  /** Track URL. */
  src: string;
  /** BCP 47 language code. */
  srclang: string;
  /** Visible label in the captions selector. */
  label: string;
  /** Track kind. Defaults to `subtitles`. */
  kind?: 'subtitles' | 'captions' | 'descriptions';
  /** Selects the track by default. */
  default?: boolean;
}

/** One chapter of the timeline. */
export interface MediaChapter {
  /** Start time in seconds. */
  start: number;
  /** Optional end time in seconds. */
  end?: number;
  /** Visible chapter label. */
  label: string;
}

/** One quality level reported by a streaming adapter. */
export interface MediaQualityLevel {
  /** Stable id or index. */
  id: string | number;
  /** Visible label, for example `720p`. */
  label: string;
  /** Vertical resolution when known. */
  height?: number;
  /** Bitrate in bits per second when known. */
  bitrate?: number;
}

/** State a streaming adapter reports back to the element. */
export interface MediaAdapterState {
  /** Available quality levels; empty hides the selector. */
  qualities?: readonly MediaQualityLevel[];
  /** Selected quality index, or `-1` for automatic selection. */
  quality?: number;
  /** Whether the adapter is still loading the manifest or media. */
  loading?: boolean;
  /** Fatal error message. */
  error?: string;
}

/** Context handed to a media adapter on mount. */
export interface MediaAdapterContext {
  /** Native media element the adapter controls. */
  media: HTMLMediaElement;
  /** Requested source URL. */
  source: string;
  /** Reports quality, loading or error state changes. */
  update(state: MediaAdapterState): void;
}

/** Mounted adapter session. */
export interface MediaAdapterSession {
  /** Switches to one quality level; `-1` restores automatic selection. */
  selectQuality?(index: number): void;
  /** Releases the player and detaches the media element. */
  destroy(): void;
}

/** Opt-in streaming adapter. Importing a module never registers it. */
export interface MediaAdapter {
  /** Stable adapter id, for example `hls` or `dash`. */
  id: string;
  /** Optional hint used by integrations to choose an adapter. */
  test?(source: string): boolean;
  /** Attaches the adapter to the native media element. */
  mount(context: MediaAdapterContext): MediaAdapterSession | Promise<MediaAdapterSession>;
}

export interface MediaPlayerPlayDetail {
  currentTime: number;
  duration: number;
}

export interface MediaPlayerTimeDetail {
  currentTime: number;
  duration: number;
}

export interface MediaPlayerChapterDetail {
  chapter: MediaChapter | null;
  index: number;
}

export interface MediaPlayerQualityDetail {
  quality: number;
  level: MediaQualityLevel | null;
}

export interface MediaPlayerErrorDetail {
  message: string;
  code?: number;
}
