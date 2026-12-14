import { msg } from '@lumbre-ui/core/i18n';
import type { MediaAdapter, MediaQualityLevel } from './media-types.js';

/**
 * Opt-in HLS adapter backed by hls.js.
 *
 * `hls.js` is an optional peer: apps that never import this subpath do not pay
 * for it. Native HLS playback is used automatically when hls.js reports no MSE
 * support. Fatal network and media errors recover a bounded number of times.
 *
 * @example
 * ```ts
 * import { hlsMediaAdapter } from '@lumbre-ui/components/media-player/hls';
 *
 * player.adapter = hlsMediaAdapter();
 * player.src = 'https://example.com/stream.m3u8';
 * ```
 */
export function hlsMediaAdapter(): MediaAdapter {
  return {
    id: 'hls',
    test: (source) => /\.m3u8(\?|#|$)/i.test(source),
    async mount(context) {
      let module: typeof import('hls.js');
      try {
        module = await import('hls.js');
      } catch {
        throw new Error(msg('Install hls.js to use the HLS adapter.', { id: 'media.hls.missing' }));
      }
      const Hls = module.default;
      if (!Hls.isSupported()) {
        if (context.media.canPlayType('application/vnd.apple.mpegurl')) {
          context.media.src = context.source;
          return {
            destroy() {
              context.media.removeAttribute('src');
            },
          };
        }
        throw new Error(
          msg('HLS playback is not supported in this browser.', { id: 'media.hls.unsupported' }),
        );
      }

      const hls = new Hls({ enableWorker: true });
      let networkRecoveries = 0;
      let mediaRecoveries = 0;
      const qualityOf = (): number => (hls.autoLevelEnabled ? -1 : hls.currentLevel);

      hls.loadSource(context.source);
      hls.attachMedia(context.media);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        const levels: MediaQualityLevel[] = hls.levels.map((level, index) => ({
          id: index,
          label: level.height ? `${level.height}p` : `Level ${index + 1}`,
          ...(level.height ? { height: level.height } : {}),
          ...(level.bitrate ? { bitrate: level.bitrate } : {}),
        }));
        context.update({ qualities: levels, quality: qualityOf(), loading: false });
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_event, data) => {
        context.update({ quality: hls.autoLevelEnabled ? -1 : (data.level ?? hls.currentLevel) });
      });
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && networkRecoveries < 2) {
          networkRecoveries += 1;
          hls.startLoad();
          return;
        }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && mediaRecoveries < 2) {
          mediaRecoveries += 1;
          hls.recoverMediaError();
          return;
        }
        context.update({
          loading: false,
          error: data.details || msg('HLS playback failed.', { id: 'media.hls.error' }),
        });
      });

      return {
        selectQuality(index: number) {
          hls.currentLevel = index < 0 ? -1 : index;
          hls.loadLevel = index < 0 ? -1 : index;
        },
        destroy() {
          hls.destroy();
          context.media.removeAttribute('src');
        },
      };
    },
  };
}
