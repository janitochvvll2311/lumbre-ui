import type { ChartProjection } from '../chart-model.js';

const MAX_MERCATOR_LATITUDE = 85;

/**
 * Equirectangular projection: longitude maps straight to x and latitude to y.
 * The choropleth renderer fits the projected bounds into the plot, so units are free.
 */
export const equirectangularProjection: ChartProjection = {
  id: 'equirectangular',
  project: (lon, lat) => [lon, lat],
};

/**
 * Web Mercator projection, clamped near the poles. `y` grows north in math
 * coordinates; the choropleth renderer flips it into the SVG frame.
 */
export const mercatorProjection: ChartProjection = {
  id: 'mercator',
  project(lon, lat) {
    const clamped = Math.max(-MAX_MERCATOR_LATITUDE, Math.min(MAX_MERCATOR_LATITUDE, lat));
    const radians = (clamped * Math.PI) / 180;
    return [(lon * Math.PI) / 180, Math.log(Math.tan(Math.PI / 4 + radians / 2))];
  },
};

export type { ChartProjection };
