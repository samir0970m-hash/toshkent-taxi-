import React, { useMemo, useState } from 'react';
import { Compass, Layers, MapPin, Navigation, RefreshCw, X } from 'lucide-react';
import {
  computeChunkLodStates,
  fetchLiveOsmDistrictSummary,
  TASHKENT_12_DISTRICTS,
  type TashkentDistrictId,
  type TashkentDistrictSpec,
} from '../game/tashkentDistrictsCatalog';

interface TashkentDistrictsModalProps {
  open: boolean;
  playerX: number;
  playerZ: number;
  onClose: () => void;
  onGps: (x: number, z: number, label: string) => void;
  onTeleport: (x: number, z: number, heading: number, label: string) => void;
}

interface OsmStats {
  loading: boolean;
  source?: 'overpass' | 'bundled';
  roadCount?: number;
  buildingCount?: number;
}

export const TashkentDistrictsModal: React.FC<TashkentDistrictsModalProps> = ({
  open,
  playerX,
  playerZ,
  onClose,
  onGps,
  onTeleport,
}) => {
  const [osmStats, setOsmStats] = useState<Partial<Record<TashkentDistrictId, OsmStats>>>({});

  const chunkMap = useMemo(() => {
    const states = computeChunkLodStates(playerX, playerZ, 940, 2600);
    return new Map(states.map((s) => [s.id, s]));
  }, [playerX, playerZ]);

  if (!open) return null;

  const handleCheckOsm = async (district: TashkentDistrictSpec) => {
    setOsmStats((prev) => ({ ...prev, [district.id]: { loading: true } }));
    const res = await fetchLiveOsmDistrictSummary(district);
    setOsmStats((prev) => ({
      ...prev,
      [district.id]: {
        loading: false,
        source: res.source,
        roadCount: res.roadCount,
        buildingCount: res.buildingCount,
      },
    }));
  };

  return (
    <div
      data-testid="districts-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl max-h-[86vh] flex flex-col rounded-2xl border border-sky-400/30 bg-[#0b1322]/95 shadow-2xl overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-white/10 bg-gradient-to-r from-sky-950/70 via-[#0d192c] to-indigo-950/60">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center shrink-0">
              <Layers className="w-4.5 h-4.5 text-sky-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold tracking-tight truncate">
                Toshkent · 12 ta Tuman (3D OSM Xarita)
              </h2>
              <p className="text-[11px] text-slate-300/80 truncate">
                Haqiqiy GPS koordinatalar, chunk-yuklanish va jonli LOD tizimi
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="districts-close-btn"
            onClick={onClose}
            className="w-8 h-8 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
            aria-label="Yopish"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-3 sm:p-4 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {TASHKENT_12_DISTRICTS.map((d) => {
            const chunk = chunkMap.get(d.id);
            const stat = osmStats[d.id];
            const distLabel = chunk ? `${Math.round(chunk.distance)} m` : '—';
            const modeLabel =
              chunk?.mode === 'detail'
                ? 'Detail 3D'
                : chunk?.mode === 'lod'
                  ? 'LOD'
                  : 'Uzoqda';
            const modeColor =
              chunk?.mode === 'detail'
                ? 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15'
                : chunk?.mode === 'lod'
                  ? 'text-amber-300 border-amber-400/40 bg-amber-500/15'
                  : 'text-slate-300 border-slate-500/40 bg-slate-500/15';

            return (
              <div
                key={d.id}
                className="rounded-xl border border-white/10 bg-[#101c31]/90 hover:border-sky-400/40 transition-colors p-3 flex flex-col gap-2"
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
                    <p className="text-[11px] font-medium text-sky-300/90 mt-0.5 truncate">
                      {d.landmarkName}
                    </p>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border shrink-0 ${modeColor}`}
                  >
                    {modeLabel} · {distLabel}
                  </span>
                </div>

                <p className="text-[11px] text-slate-300/80 leading-snug line-clamp-2">
                  {d.description}
                </p>

                <div className="flex items-center justify-between text-[10px] text-slate-400 gap-2">
                  <span className="font-mono truncate">
                    {d.lat.toFixed(4)}° N, {d.lon.toFixed(4)}° E
                  </span>
                  <span className="truncate">{d.majorRoads[0]}</span>
                </div>

                {stat && !stat.loading && stat.roadCount !== undefined && (
                  <div className="flex items-center justify-between rounded-lg bg-slate-900/70 border border-white/10 px-2 py-1 text-[10px] text-slate-200">
                    <span>
                      Yo‘llar: <strong className="text-sky-300">{stat.roadCount}</strong> · Binolar:{' '}
                      <strong className="text-emerald-300">{stat.buildingCount}</strong>
                    </span>
                    <span className="text-slate-400">
                      {stat.source === 'overpass' ? 'OSM Live' : 'Offline kesh'}
                    </span>
                  </div>
                )}

                <div className="flex items-center gap-1.5 pt-0.5">
                  <button
                    type="button"
                    data-testid={`district-go-${d.id}`}
                    onClick={() => {
                      onTeleport(d.centerX, d.centerZ + 18, Math.PI, d.name);
                      onClose();
                    }}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    Borish
                  </button>
                  <button
                    type="button"
                    data-testid={`district-gps-${d.id}`}
                    onClick={() => {
                      onGps(d.centerX, d.centerZ + 18, d.name);
                      onClose();
                    }}
                    className="px-2.5 py-1.5 rounded-lg border border-amber-400/50 bg-amber-500/15 hover:bg-amber-500/25 text-amber-200 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    GPS
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleCheckOsm(d)}
                    disabled={Boolean(stat?.loading)}
                    className="px-2 py-1.5 rounded-lg border border-white/15 bg-white/5 hover:bg-white/15 text-slate-200 text-xs flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    title="OpenStreetMap tekshiruv"
                  >
                    {stat?.loading ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-sky-300" />
                    ) : (
                      <MapPin className="w-3.5 h-3.5 text-sky-300" />
                    )}
                    OSM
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
