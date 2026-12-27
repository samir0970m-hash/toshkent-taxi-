import React from 'react';
import { Compass, Navigation, Sparkles, X } from 'lucide-react';
import { DUBAI_8_DISTRICTS } from '../game/dubaiDistrictsCatalog';

interface DubaiDistrictsModalProps {
  open: boolean;
  playerX: number;
  playerZ: number;
  onClose: () => void;
  onGps: (x: number, z: number, label: string) => void;
  onTeleport: (x: number, z: number, heading: number, label: string) => void;
}

export const DubaiDistrictsModal: React.FC<DubaiDistrictsModalProps> = ({
  open,
  playerX,
  playerZ,
  onClose,
  onGps,
  onTeleport,
}) => {
  if (!open) return null;

  return (
    <div
      data-testid="dubai-districts-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl border border-amber-400/35 bg-[#0b1322]/95 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-amber-950/60 via-[#0d192c] to-cyan-950/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/20 border border-amber-400/40 flex items-center justify-center shrink-0">
              <Sparkles className="w-4.5 h-4.5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">
                Dubay · 8 ta Tuman (3D Shahar Xaritasi)
              </h2>
              <p className="text-[11px] text-slate-300/80 truncate">
                Burj Khalifa, Dubai Mall, Kelajak Muzeyi, Burj Al Arab, Dubai Frame va Palm Jumeirah
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="dubai-districts-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {DUBAI_8_DISTRICTS.map((d) => {
            const distM = Math.round(Math.hypot(playerX - d.centerX, playerZ - d.centerZ));
            return (
              <div
                key={d.id}
                className="rounded-xl border border-white/10 bg-[#101c31]/90 hover:border-amber-400/45 transition-colors p-3 flex flex-col gap-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: d.accent }}
                      />
                      <span className="text-sm font-bold text-white truncate">{d.name}</span>
                    </div>
                    <p className="text-[11px] font-medium text-amber-300/90 mt-0.5 truncate">
                      {d.landmarkName}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold border border-cyan-400/35 bg-cyan-500/15 text-cyan-200 shrink-0">
                    {distM} m
                  </span>
                </div>

                <p className="text-[11px] text-slate-300/80 leading-snug line-clamp-2">
                  {d.description}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 gap-2">
                  <span className="font-mono truncate">
                    {d.lat.toFixed(4)}° N, {d.lon.toFixed(4)}° E
                  </span>
                  <span className="truncate">{d.buildingSummary}</span>
                </div>

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    data-testid={`dubai-go-${d.id}`}
                    onClick={() => {
                      const zOffset = d.id === 'palm_jumeirah' ? -56 : 36;
                      onTeleport(d.centerX, d.centerZ + zOffset, d.spawnHeading, d.name);
                      onClose();
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Borish
                  </button>
                  <button
                    type="button"
                    data-testid={`dubai-gps-${d.id}`}
                    onClick={() => {
                      onGps(d.centerX, d.centerZ + 30, d.name);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-cyan-400/50 bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-200 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    GPS
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
