import type { VisualFilterId } from './types.ts';

export const XIVA_CENTER = { x: -1450, z: 980 } as const;

export const VISUAL_FILTER_ORDER: VisualFilterId[] = ['natural', 'cinema', 'neon'];

export function cycleVisualFilter(current: VisualFilterId): VisualFilterId {
  const idx = VISUAL_FILTER_ORDER.indexOf(current);
  return VISUAL_FILTER_ORDER[(idx + 1) % VISUAL_FILTER_ORDER.length];
}

export function getVisualFilterLabelUz(filter: VisualFilterId): string {
  if (filter === 'cinema') return 'Kino';
  if (filter === 'neon') return 'Neon';
  return 'Tabiiy';
}

export function isInsideXiva(x: number, z: number): boolean {
  return x < -820 && z > 580;
}

/**
 * Pure guardrail containment check for a car along a straight boulevard segment.
 * Returns the clamped coordinate so vehicles stay safely inside the paved road edge.
 */
export function clampToGuardrail(pos: number, center: number, halfWidth: number): number {
  const limit = Math.max(0, halfWidth);
  if (pos < center - limit) return center - limit;
  if (pos > center + limit) return center + limit;
  return pos;
}

export function getHighwayLampCount(segmentLength: number, spacing = 42): number {
  if (segmentLength <= 0 || spacing <= 0) return 0;
  return Math.max(1, Math.floor(segmentLength / spacing));
}
