declare module 'hls.js' {
  interface HlsErrorData {
    fatal?: boolean;
    type?: string;
    details?: string;
    reason?: string;
  }

  interface HlsLevel {
    height?: number;
    bitrate?: number;
    name?: string;
  }

  export default class Hls {
    static isSupported(): boolean;
    static Events: {
      MANIFEST_PARSED: string;
      LEVEL_SWITCHED: string;
      ERROR: string;
    };
    static ErrorTypes: {
      NETWORK_ERROR: string;
      MEDIA_ERROR: string;
    };
    levels: HlsLevel[];
    autoLevelEnabled: boolean;
    currentLevel: number;
    loadLevel: number;
    constructor(config?: Record<string, unknown>);
    loadSource(source: string): void;
    attachMedia(media: HTMLMediaElement): void;
    on(
      event: string,
      listener: (event: unknown, data: HlsErrorData & { level?: number }) => void,
    ): void;
    startLoad(): void;
    recoverMediaError(): void;
    destroy(): void;
  }
}

declare module 'dashjs' {
  interface DashQuality {
    index?: number;
    qualityIndex?: number;
    height?: number;
    bitrate?: number;
  }

  interface DashPlayer {
    initialize(media: HTMLMediaElement, source?: string, autoPlay?: boolean): void;
    attachSource(source: string): void;
    attachView(view: HTMLMediaElement): void;
    destroy(): void;
    on(type: string, listener: (...args: unknown[]) => void, scope?: unknown): void;
    getBitrateInfoListFor(type: string): DashQuality[];
    setQualityFor(type: string, index: number): void;
    setAutoSwitchQualityFor?(type: string, enabled: boolean): void;
  }

  const dashjs: {
    MediaPlayer(): { create(): DashPlayer };
  };
  export default dashjs;
}
