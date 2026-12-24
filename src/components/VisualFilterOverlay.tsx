import type { VisualFilterId } from '../game/types';

interface VisualFilterOverlayProps {
  filter: VisualFilterId;
}

export function VisualFilterOverlay({ filter }: VisualFilterOverlayProps) {
  if (filter === 'natural') return null;

  if (filter === 'cinema') {
    return (
      <div
        className="pointer-events-none fixed inset-0 z-[4]"
        aria-hidden="true"
        data-testid="visual-filter-cinema"
        style={{
          background:
            'radial-gradient(ellipse at 50% 42%, rgba(255,214,138,0.12) 0%, rgba(255,176,92,0.06) 46%, rgba(16,24,42,0.34) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />
    );
  }

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[4]"
      aria-hidden="true"
      data-testid="visual-filter-neon"
      style={{
        background:
          'radial-gradient(ellipse at 50% 48%, rgba(56,189,248,0.09) 0%, rgba(168,85,247,0.1) 52%, rgba(9,13,30,0.44) 100%)',
        boxShadow: 'inset 0 0 110px rgba(14,165,233,0.22)',
      }}
    />
  );
}
