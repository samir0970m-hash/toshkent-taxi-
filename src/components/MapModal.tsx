import { X } from 'lucide-react';
import {
  CITY_HALF_SIZE,
  DISTRICTS,
  FARGONA_CENTER_X,
  FARGONA_HALF_X,
  FARGONA_HALF_Z,
  FARGONA_XS,
  FARGONA_ZS,
  HIGHWAY_X_END,
  HIGHWAY_X_START,
  HIGHWAY_Z,
  HOUSES,
  LANDMARKS,
  ROAD_XS,
  ROAD_ZS,
  SERVICE_LOCATIONS,
  TRAFFIC_LIGHT_INTERSECTIONS,
  UZBEKISTAN_CITIES,
  UZBEKISTAN_OUTLINE,
  WORLD_MAX_X,
  WORLD_MAX_Z,
  WORLD_MIN_X,
  WORLD_MIN_Z,
} from '../game/data';
import type { ActivePassengerJob, HouseId, MafiaStage, RoutePoint } from '../game/types';

interface MapModalProps {
  playerPos: { x: number; z: number; heading: number };
  ownedHouses: HouseId[];
  activeJob: ActivePassengerJob | null;
  waitingJobs: ActivePassengerJob[];
  routePoints: RoutePoint[];
  policePositions?: Array<{ x: number; z: number; chasing: boolean }>;
  mafiaStage?: MafiaStage;
  onSelectGps: (x: number, z: number, label: string) => void;
  onClose: () => void;
}

const WORLD_W = WORLD_MAX_X - WORLD_MIN_X; // 920
const WORLD_H = WORLD_MAX_Z - WORLD_MIN_Z; // 450
const SVG_W = 200;
const SVG_H = (WORLD_H / WORLD_W) * SVG_W; // ~97.8

function toXPct(x: number): number {
  return ((x - WORLD_MIN_X) / WORLD_W) * 100;
}

function toZPct(z: number): number {
  return ((z - WORLD_MIN_Z) / WORLD_H) * 100;
}

function toSvgX(x: number): number {
  return ((x - WORLD_MIN_X) / WORLD_W) * SVG_W;
}

function toSvgZ(z: number): number {
  return ((z - WORLD_MIN_Z) / WORLD_H) * SVG_H;
}

export function MapModal({
  playerPos,
  ownedHouses,
  activeJob,
  waitingJobs,
  routePoints,
  policePositions = [],
  mafiaStage = 'idle',
  onSelectGps,
  onClose,
}: MapModalProps) {
  const uzPoly = UZBEKISTAN_OUTLINE.map(([x, y]) => `${x * 240},${y * 150}`).join(' ');
  const routePolyline = routePoints
    .map((p) => `${toSvgX(p.x).toFixed(2)},${toSvgZ(p.z).toFixed(2)}`)
    .join(' ');
  const waitingPickupIds = new Set(waitingJobs.map((j) => j.pickup.id));
  const ridingDestId = activeJob?.stage === 'riding' ? activeJob.destination.id : null;

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-[#050b14]/82">
      <div
        className="w-full max-w-6xl max-h-[90vh] flex flex-col rounded-xl border border-white/15 shadow-2xl text-white overflow-hidden"
        style={{ backgroundColor: '#0e192b' }}
        role="dialog"
        aria-label="Toshkent, Qamchiq va Farg‘ona xaritasi"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div>
            <h2
              className="text-xl sm:text-2xl font-bold text-white"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Toshkent — Qamchiq — Farg‘ona xaritasi
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Sariq chiziq bo‘ylab harakatlaning · GPS o‘rnatish uchun nuqtani bosing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Xaritani yopish"
            className="w-9 h-9 rounded-lg border border-white/15 flex items-center justify-center text-slate-300 hover:bg-slate-800 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto toshkent-scroll grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-4 items-start">
          {/* Interactive Massive Map (Toshkent + Qamchiq Highway + Farg‘ona!) */}
          <div
            className="relative w-full mx-auto rounded-lg bg-[#091526] border border-white/15 overflow-hidden"
            style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}
          >
            <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="absolute inset-0 w-full h-full">
              {/* Valley ground backdrop */}
              <rect x="0" y="0" width={SVG_W} height={SVG_H} fill="#0c1b2d" />

              {/* Toshkent city colorful shaded block + emerald parks */}
              <rect
                x={toSvgX(-CITY_HALF_SIZE)}
                y={toSvgZ(-CITY_HALF_SIZE)}
                width={toSvgX(CITY_HALF_SIZE) - toSvgX(-CITY_HALF_SIZE)}
                height={toSvgZ(CITY_HALF_SIZE) - toSvgZ(-CITY_HALF_SIZE)}
                fill="#14324d"
                rx="2"
              />
              <circle cx={toSvgX(0)} cy={toSvgZ(0)} r="7.5" fill="#15803d" opacity="0.52" />
              <circle cx={toSvgX(280)} cy={toSvgZ(-140)} r="7.0" fill="#10b981" opacity="0.42" />
              <circle cx={toSvgX(-280)} cy={toSvgZ(140)} r="7.5" fill="#10b981" opacity="0.42" />
              <circle cx={toSvgX(-180)} cy={toSvgZ(-280)} r="6.2" fill="#22c55e" opacity="0.35" />

              {/* Qamchiq mountain pass corridor */}
              <rect
                x={toSvgX(HIGHWAY_X_START)}
                y={toSvgZ(-28)}
                width={toSvgX(HIGHWAY_X_END) - toSvgX(HIGHWAY_X_START)}
                height={toSvgZ(28) - toSvgZ(-28)}
                fill="#3b321c"
              />

              {/* Farg‘ona lush green valley shaded block */}
              <rect
                x={toSvgX(FARGONA_CENTER_X - FARGONA_HALF_X)}
                y={toSvgZ(-FARGONA_HALF_Z)}
                width={toSvgX(FARGONA_CENTER_X + FARGONA_HALF_X) - toSvgX(FARGONA_CENTER_X - FARGONA_HALF_X)}
                height={toSvgZ(FARGONA_HALF_Z) - toSvgZ(-FARGONA_HALF_Z)}
                fill="#104237"
                rx="2"
              />

              {/* Anhor canal (Toshkent) */}
              <path
                d={`M ${toSvgX(-56 + Math.sin(-CITY_HALF_SIZE * 0.006) * 22)} ${toSvgZ(-CITY_HALF_SIZE)} Q ${toSvgX(-34)} ${SVG_H / 2} ${toSvgX(-56 + Math.sin(CITY_HALF_SIZE * 0.006) * 22)} ${toSvgZ(CITY_HALF_SIZE)}`}
                stroke="#0284c7"
                strokeWidth="1.6"
                fill="none"
                opacity="0.7"
              />

              {/* Toshkent Roads */}
              {ROAD_XS.map((rx) => (
                <line
                  key={`rx_${rx}`}
                  x1={toSvgX(rx)}
                  y1={toSvgZ(-CITY_HALF_SIZE)}
                  x2={toSvgX(rx)}
                  y2={toSvgZ(CITY_HALF_SIZE)}
                  stroke="#334155"
                  strokeWidth="1.25"
                />
              ))}
              {ROAD_ZS.map((rz) => (
                <line
                  key={`rz_${rz}`}
                  x1={toSvgX(-CITY_HALF_SIZE)}
                  y1={toSvgZ(rz)}
                  x2={toSvgX(CITY_HALF_SIZE)}
                  y2={toSvgZ(rz)}
                  stroke="#334155"
                  strokeWidth="1.25"
                />
              ))}
              {/* Light-blue BRT center bus lane on x = 0 */}
              <line
                x1={toSvgX(0)}
                y1={toSvgZ(-CITY_HALF_SIZE)}
                x2={toSvgX(0)}
                y2={toSvgZ(-32)}
                stroke="#38bdf8"
                strokeWidth="0.6"
              />
              <line
                x1={toSvgX(0)}
                y1={toSvgZ(32)}
                x2={toSvgX(0)}
                y2={toSvgZ(CITY_HALF_SIZE)}
                stroke="#38bdf8"
                strokeWidth="0.6"
              />

              {/* Qamchiq Dovoni Highway */}
              <line
                x1={toSvgX(HIGHWAY_X_START)}
                y1={toSvgZ(HIGHWAY_Z)}
                x2={toSvgX(HIGHWAY_X_END)}
                y2={toSvgZ(HIGHWAY_Z)}
                stroke="#475569"
                strokeWidth="3.2"
              />
              <line
                x1={toSvgX(HIGHWAY_X_START)}
                y1={toSvgZ(HIGHWAY_Z)}
                x2={toSvgX(HIGHWAY_X_END)}
                y2={toSvgZ(HIGHWAY_Z)}
                stroke="#cbd5e1"
                strokeWidth="0.45"
                strokeDasharray="2 2"
              />

              {/* Farg‘ona Roads */}
              {FARGONA_XS.map((fx) => (
                <line
                  key={`fx_${fx}`}
                  x1={toSvgX(fx)}
                  y1={toSvgZ(-FARGONA_HALF_Z)}
                  x2={toSvgX(fx)}
                  y2={toSvgZ(FARGONA_HALF_Z)}
                  stroke="#2f4f4f"
                  strokeWidth="1.25"
                />
              ))}
              {FARGONA_ZS.map((fz) => (
                <line
                  key={`fz_${fz}`}
                  x1={toSvgX(FARGONA_CENTER_X - FARGONA_HALF_X)}
                  y1={toSvgZ(fz)}
                  x2={toSvgX(FARGONA_CENTER_X + FARGONA_HALF_X)}
                  y2={toSvgZ(fz)}
                  stroke="#2f4f4f"
                  strokeWidth="1.25"
                />
              ))}

              {/* Amir Temur roundabout */}
              <circle cx={toSvgX(0)} cy={toSvgZ(0)} r="3.4" fill="#0f766e" stroke="#64748b" strokeWidth="1.2" />

              {/* Traffic light intersection micro-markers */}
              {TRAFFIC_LIGHT_INTERSECTIONS.map((tl) => (
                <circle
                  key={tl.id}
                  cx={toSvgX(tl.x)}
                  cy={toSvgZ(tl.z)}
                  r="0.95"
                  fill="#ef4444"
                  opacity="0.75"
                />
              ))}

              {/* BRIGHT YELLOW ROUTE LINE (#facc15) following road grid! */}
              {routePoints.length >= 2 && (
                <>
                  <polyline
                    points={routePolyline}
                    fill="none"
                    stroke="#091526"
                    strokeWidth="2.9"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                  <polyline
                    points={routePolyline}
                    fill="none"
                    stroke="#facc15"
                    strokeWidth="1.75"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </>
              )}

              {/* City banners */}
              <text
                x={toSvgX(0)}
                y={toSvgZ(-495)}
                textAnchor="middle"
                fill="#facc15"
                fontSize="4.6"
                fontWeight="800"
                stroke="#08101c"
                strokeWidth="1.0"
                paintOrder="stroke fill"
              >
                TOSHKENT
              </text>
              <text
                x={toSvgX(1000)}
                y={toSvgZ(-60)}
                textAnchor="middle"
                fill="#eab308"
                fontSize="3.6"
                fontWeight="700"
                stroke="#08101c"
                strokeWidth="0.9"
                paintOrder="stroke fill"
              >
                Qamchiq dovoni
              </text>
              <text
                x={toSvgX(FARGONA_CENTER_X)}
                y={toSvgZ(-495)}
                textAnchor="middle"
                fill="#34d399"
                fontSize="4.6"
                fontWeight="800"
                stroke="#08101c"
                strokeWidth="1.0"
                paintOrder="stroke fill"
              >
                FARG‘ONA
              </text>

              {/* District labels */}
              {DISTRICTS.filter((d) => d.id !== 'qamchiq').map((d) => (
                <text
                  key={d.id}
                  x={toSvgX(d.x)}
                  y={toSvgZ(d.z) - 2.0}
                  textAnchor="middle"
                  fill={d.color}
                  fontSize="2.2"
                  fontWeight="700"
                  stroke="#08101c"
                  strokeWidth="0.65"
                  paintOrder="stroke fill"
                  opacity="0.92"
                >
                  {d.id === 'markaz'
                    ? 'Amir Temur'
                    : d.id === 'eskishahar'
                      ? 'Eski Shahar'
                      : d.id === 'mirzoulugbek'
                        ? 'M. Ulug‘bek'
                        : d.id === 'tashkentcity'
                          ? 'Tashkent City'
                          : d.id === 'fargona_markaz'
                            ? 'Al-Farg‘oniy'
                            : d.id === 'fargona_bozor'
                              ? 'Dehqon bozor'
                              : d.id === 'fargona_fardu'
                                ? 'FarDU'
                                : d.id === 'sergeli'
                                  ? 'Aeroport'
                                  : d.name.split(' ')[0]}
                </text>
              ))}
            </svg>

            {/* Clickable landmarks & ALL waiting passengers */}
            {LANDMARKS.map((lm) => {
              const isWaitingPickup = waitingPickupIds.has(lm.id);
              const isDest = ridingDestId === lm.id;
              return (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => onSelectGps(lm.x, lm.z, lm.name)}
                  title={lm.name}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus-visible:outline-none"
                  style={{ left: `${toXPct(lm.x)}%`, top: `${toZPct(lm.z)}%` }}
                >
                  <span
                    className={`block rounded-full border-2 border-white shadow ${
                      isDest
                        ? 'w-4 h-4 bg-amber-400'
                        : isWaitingPickup
                          ? 'w-3.5 h-3.5 bg-teal-400'
                          : 'w-2 h-2 bg-slate-200/85 group-hover:scale-125 transition-transform'
                    }`}
                  />
                  <span className="hidden sm:block absolute left-1/2 -translate-x-1/2 top-4 px-1.5 py-0.5 rounded bg-[#08101c]/95 text-[10px] font-semibold text-white whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none z-10 border border-white/15">
                    {lm.name}
                    {isWaitingPickup ? ' · Yo‘lovchi' : ''}
                  </span>
                </button>
              );
            })}

            {/* Bank (B), Magazin (M), and Mafia (!) clickable map pins */}
            {[
              { ...SERVICE_LOCATIONS.bank, code: 'B', bg: 'bg-sky-500' },
              { ...SERVICE_LOCATIONS.shop, code: 'M', bg: 'bg-emerald-500' },
              {
                ...(mafiaStage === 'to_pickup'
                  ? SERVICE_LOCATIONS.mafia_pickup
                  : mafiaStage === 'chase'
                    ? SERVICE_LOCATIONS.mafia_dropoff
                    : SERVICE_LOCATIONS.mafia_boss),
                code: '!',
                bg: 'bg-rose-600',
              },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => onSelectGps(s.x, s.z, s.name)}
                title={s.name}
                className={`absolute -translate-x-1/2 -translate-y-1/2 w-5 h-5 rounded-full ${s.bg} border-2 border-white text-[10px] font-extrabold text-white flex items-center justify-center shadow-lg cursor-pointer z-10`}
                style={{ left: `${toXPct(s.x)}%`, top: `${toZPct(s.z)}%` }}
              >
                {s.code}
              </button>
            ))}

            {/* YPX Police cars on map */}
            {policePositions.map((p, idx) => (
              <div
                key={`pol_${idx}`}
                className="absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-blue-500 border-2 border-red-400 shadow pointer-events-none z-10"
                style={{ left: `${toXPct(p.x)}%`, top: `${toZPct(p.z)}%` }}
                title="YPX Politsiya"
              />
            ))}

            {/* Houses */}
            {HOUSES.map((h) => {
              const owned = ownedHouses.includes(h.id);
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => onSelectGps(h.x, h.z, h.name)}
                  title={h.name}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-sm border border-black/50 cursor-pointer ${
                    owned ? 'bg-[#facc15]' : 'bg-sky-400'
                  }`}
                  style={{ left: `${toXPct(h.x)}%`, top: `${toZPct(h.z)}%` }}
                  aria-label={`Uy: ${h.name}`}
                />
              );
            })}

            {/* Player taxi marker */}
            <div
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
              style={{
                left: `${Math.max(2, Math.min(98, toXPct(playerPos.x)))}%`,
                top: `${Math.max(2, Math.min(98, toZPct(playerPos.z)))}%`,
                transform: `translate(-50%, -50%) rotate(${-playerPos.heading + Math.PI}rad)`,
              }}
            >
              <svg viewBox="0 0 20 20" className="w-5 h-5 drop-shadow">
                <polygon points="10,1 18,18 10,13 2,18" fill="#facc15" stroke="#0f172a" strokeWidth="2" />
              </svg>
            </div>
          </div>

          {/* Right Panel: Uzbekistan Country Map + Legend + Quick GPS */}
          <div className="flex flex-col gap-3">
            <div className="rounded-lg border border-white/15 bg-[#091526] p-3">
              <h3 className="text-xs font-bold text-slate-200 mb-2">O‘zbekiston xaritasi</h3>
              <svg viewBox="0 0 240 150" className="w-full h-auto">
                <polygon points={uzPoly} fill="#0f3d4c" stroke="#14b8a6" strokeWidth="2" />
                {/* Highway link Toshkent -> Farg‘ona */}
                <line
                  x1={0.77 * 240}
                  y1={0.34 * 150}
                  x2={0.9 * 240}
                  y2={0.43 * 150}
                  stroke="#facc15"
                  strokeWidth="2.2"
                />
                {UZBEKISTAN_CITIES.map((city) => {
                  const isActive = city.name === 'Toshkent' || city.name === 'Farg‘ona';
                  const hideDense = city.name === 'Namangan' || city.name === 'Andijon';
                  const dx = city.name === 'Farg‘ona' ? -2 : city.capital ? -12 : 0;
                  const dy = city.name === 'Farg‘ona' ? 14 : city.capital ? -8 : city.name === 'Buxoro' ? 10 : -5;
                  return (
                    <g key={city.name}>
                      <circle
                        cx={city.x * 240}
                        cy={city.y * 150}
                        r={isActive ? 4.2 : 2.1}
                        fill={isActive ? '#facc15' : '#e2e8f0'}
                      />
                      {!hideDense && (
                        <text
                          x={city.x * 240 + dx}
                          y={city.y * 150 + dy}
                          textAnchor="middle"
                          fontSize={isActive ? '8.5' : '6.6'}
                          fontWeight={isActive ? '800' : '600'}
                          fill={isActive ? '#facc15' : '#e2e8f0'}
                          stroke="#091526"
                          strokeWidth="1.6"
                          paintOrder="stroke fill"
                        >
                          {city.name}
                        </text>
                      )}
                    </g>
                  );
                })}
              </svg>
              <p className="text-[11px] text-slate-400 mt-1.5">
                Toshkent va Farg‘ona — faol 3D xarita
              </p>
            </div>

            <div className="rounded-lg border border-white/15 bg-[#091526] p-3 text-xs space-y-1.5">
              <h3 className="font-bold text-slate-200">Belgilar</h3>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-4 h-1 bg-[#facc15] rounded" />
                <span>Sariq yo‘nalish chizig‘i</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-3 h-3 rounded-full bg-teal-400 border border-white" />
                <span>Yo‘lovchi ({waitingJobs.length})</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-3 h-3 rounded-full bg-amber-400 border border-white" />
                <span>Faol manzil</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                <span>Svetofor (jarima)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-4 h-4 rounded-full bg-sky-500 text-white text-[9px] font-bold flex items-center justify-center">B</span>
                <span>Kapitalbank</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] font-bold flex items-center justify-center">M</span>
                <span>Korzinka Magazin</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-4 h-4 rounded-full bg-rose-600 text-white text-[9px] font-bold flex items-center justify-center">!</span>
                <span>Mafiya (2 mln so‘m)</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-3 h-3 rounded-full bg-blue-500 border-2 border-red-400" />
                <span>YPX Politsiya</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <span className="w-3 h-3 rounded-sm bg-[#facc15]" />
                <span>Sizning uyingiz</span>
              </div>
            </div>

            <div className="rounded-lg border border-white/15 bg-[#091526] p-3 text-xs max-h-48 overflow-y-auto toshkent-scroll space-y-1">
              <h3 className="font-bold text-slate-200 mb-1.5">Tezkor GPS</h3>
              {[
                LANDMARKS.find((l) => l.id === 'amir_temur'),
                LANDMARKS.find((l) => l.id === 'tashkent_city'),
                LANDMARKS.find((l) => l.id === 'hilton_tashkent'),
                LANDMARKS.find((l) => l.id === 'nbc_center'),
                LANDMARKS.find((l) => l.id === 'oliy_majlis'),
                LANDMARKS.find((l) => l.id === 'navoi_theater'),
                LANDMARKS.find((l) => l.id === 'circus'),
                LANDMARKS.find((l) => l.id === 'humo_arena'),
                LANDMARKS.find((l) => l.id === 'ashxobod'),
                LANDMARKS.find((l) => l.id === 'bunyodkor'),
                LANDMARKS.find((l) => l.id === 'chorsu'),
                LANDMARKS.find((l) => l.id === 'hast_imom'),
                LANDMARKS.find((l) => l.id === 'tv_tower'),
                LANDMARKS.find((l) => l.id === 'aeroport'),
                LANDMARKS.find((l) => l.id === 'qamchiq_choyxona'),
                LANDMARKS.find((l) => l.id === 'fargona_gate'),
                LANDMARKS.find((l) => l.id === 'al_fargoniy'),
                LANDMARKS.find((l) => l.id === 'fargona_bozor'),
                LANDMARKS.find((l) => l.id === 'fardu'),
              ]
                .filter((x): x is NonNullable<typeof x> => Boolean(x))
                .map((lm) => (
                  <button
                    key={lm.id}
                    type="button"
                    onClick={() => onSelectGps(lm.x, lm.z, lm.name)}
                    className="w-full text-left px-2 py-1 rounded hover:bg-slate-800 text-slate-300 hover:text-[#facc15] transition-colors cursor-pointer truncate"
                  >
                    {lm.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
