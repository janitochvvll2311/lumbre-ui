import { isCategorical, seriesPoints } from '../../chart-model.js';
import type { ChartGeo, ChartGeoFeature, ChartProjection } from '../../chart-model.js';
import type {
  ChartGeometry,
  ChartHit,
  ChartLegendItem,
  ChartMark,
  ChartRenderContext,
  ChartRenderer,
} from '../../chart-renderer.js';
import { MIN_OPACITY, intensity, round, scaleLegend } from '../scale.js';

interface Point {
  x: number;
  y: number;
}

interface ProjectedFeature {
  featureIndex: number;
  categoryIndex: number;
  value?: number;
  /** Polygons in frame coordinates; each polygon is a list of rings. */
  polygons: Point[][][];
}

interface ProjectionResult {
  features: ProjectedFeature[];
  min: number;
  max: number;
}

function projectFeature(feature: ChartGeoFeature, projection: ChartProjection): Point[][][] {
  const geometry = feature.geometry;
  const source = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates;
  const polygons: Point[][][] = [];
  for (const polygon of source) {
    const rings: Point[][] = [];
    for (const ring of polygon) {
      const points: Point[] = [];
      for (const position of ring) {
        const lon = position[0];
        const lat = position[1];
        if (typeof lon !== 'number' || typeof lat !== 'number') continue;
        if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
        const [x, y] = projection.project(lon, lat);
        if (Number.isFinite(x) && Number.isFinite(y)) points.push({ x, y });
      }
      if (points.length >= 3) rings.push(points);
    }
    if (rings.length > 0) polygons.push(rings);
  }
  return polygons;
}

/** Projects every feature and fits the combined bounds into the plot. */
function project(context: ChartRenderContext): ProjectionResult | null {
  const { spec, frame } = context;
  const geo: ChartGeo | undefined = spec.geo;
  const projection = geo?.projection;
  const categories = spec.categories ?? [];
  if (
    !geo ||
    !isCategorical(spec) ||
    !projection ||
    typeof projection.project !== 'function' ||
    geo.features.length === 0
  ) {
    return null;
  }

  const prepared: Array<{ featureIndex: number; polygons: Point[][][] }> = [];
  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  geo.features.forEach((feature, featureIndex) => {
    const polygons = projectFeature(feature, projection);
    if (polygons.length === 0) return;
    prepared.push({ featureIndex, polygons });
    for (const polygon of polygons) {
      for (const ring of polygon) {
        for (const point of ring) {
          minX = Math.min(minX, point.x);
          maxX = Math.max(maxX, point.x);
          minY = Math.min(minY, point.y);
          maxY = Math.max(maxY, point.y);
        }
      }
    }
  });
  if (prepared.length === 0 || !Number.isFinite(minX)) return null;

  const plot = frame.plot;
  const width = maxX - minX || 1;
  const height = maxY - minY || 1;
  const scale = Math.min(plot.width / width, plot.height / height);
  const offsetX = plot.x + (plot.width - width * scale) / 2;
  const offsetY = plot.y + (plot.height - height * scale) / 2;
  const mapPoint = (point: Point): Point => ({
    x: offsetX + (point.x - minX) * scale,
    y: offsetY + (maxY - point.y) * scale,
  });

  const series = spec.series[0];
  const values = new Map<number, number>();
  if (series) {
    for (const point of seriesPoints(series, spec)) values.set(point.x, point.y);
  }
  const numeric = [...values.values()];
  const min = numeric.length > 0 ? Math.min(...numeric) : 0;
  const max = numeric.length > 0 ? Math.max(...numeric) : 0;

  const features: ProjectedFeature[] = [];
  for (const { featureIndex, polygons } of prepared) {
    const feature = geo.features[featureIndex];
    if (!feature) continue;
    const id = feature.id == null ? String(featureIndex) : String(feature.id);
    const categoryIndex = categories.indexOf(id);
    features.push({
      featureIndex,
      categoryIndex,
      value: categoryIndex >= 0 ? values.get(categoryIndex) : undefined,
      polygons: polygons.map((polygon) => polygon.map((ring) => ring.map(mapPoint))),
    });
  }

  return { features, min, max };
}

function ringPath(ring: Point[]): string {
  return `${ring
    .map((point, index) => `${index === 0 ? 'M' : 'L'}${round(point.x)} ${round(point.y)}`)
    .join(' ')} Z`;
}

function featurePath(polygons: Point[][][]): string {
  return polygons
    .map((polygon) => polygon.map(ringPath).join(' '))
    .filter(Boolean)
    .join(' ');
}

function pointInRing(x: number, y: number, ring: Point[]): boolean {
  let inside = false;
  for (let index = 0, previous = ring.length - 1; index < ring.length; previous = index++) {
    const current = ring[index];
    const before = ring[previous];
    if (!current || !before) continue;
    const intersects =
      current.y > y !== before.y > y &&
      x < ((before.x - current.x) * (y - current.y)) / (before.y - current.y) + current.x;
    if (intersects) inside = !inside;
  }
  return inside;
}

function featureAt(feature: ProjectedFeature, x: number, y: number): boolean {
  for (const polygon of feature.polygons) {
    let crossings = 0;
    for (const ring of polygon) {
      if (pointInRing(x, y, ring)) crossings += 1;
    }
    if (crossings % 2 === 1) return true;
  }
  return false;
}

function geoLegend(context: ChartRenderContext): ChartLegendItem[] {
  const result = project(context);
  const color = context.colors[0] ?? 'var(--lm-color-chart-1)';
  const min = result?.min ?? 0;
  const max = result?.max ?? 0;
  return scaleLegend(context, color, min, max);
}

/**
 * Choropleth renderer: projected polygon features colored by value.
 *
 * The projection is an opt-in object supplied through `chart.geo.projection`;
 * importing `@lumbre-ui/components/chart/projections` exports ready-made ones.
 * Features match `categories` by `feature.id` and take values from the first
 * series. The frame owns the legend and the accessible table.
 */
export const choroplethChartRenderer: ChartRenderer = {
  id: 'choropleth',
  axes: 'none',
  test: (spec) =>
    isCategorical(spec) &&
    Boolean(spec.geo?.features?.length) &&
    typeof spec.geo?.projection?.project === 'function',
  layout(context: ChartRenderContext): ChartGeometry {
    const result = project(context);
    if (!result) return { marks: [] };
    const fill = context.colors[0] ?? 'var(--lm-color-chart-1)';
    const marks: ChartMark[] = result.features.map((feature) => {
      const opacity =
        feature.value === undefined
          ? MIN_OPACITY
          : intensity(feature.value, result.min, result.max);
      return {
        kind: 'path',
        d: featurePath(feature.polygons),
        series: 0,
        closed: true,
        fill,
        opacity: round(opacity),
      };
    });
    return { marks };
  },
  hitTest(context, _geometry, x, y): ChartHit | null {
    const result = project(context);
    if (!result) return null;
    for (const feature of result.features) {
      if (!featureAt(feature, x, y)) continue;
      return {
        series: 0,
        index: feature.categoryIndex >= 0 ? feature.categoryIndex : feature.featureIndex,
        value: feature.value ?? 0,
        x,
        y,
      };
    }
    return null;
  },
  legend: geoLegend,
};
