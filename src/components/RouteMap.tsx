import { useState } from 'react';
import { MapPin, Droplets, HeartPulse, Ambulance, Info } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getT } from '../i18n/translations';

interface Waypoint {
  id: string;
  km: string;
  titleEn: string;
  titleId: string;
  descEn: string;
  descId: string;
  x: number;
  y: number;
  category: '5K' | '2K' | 'both';
}

const WAYPOINTS: Waypoint[] = [
  {
    id: 'start',
    km: '0.0 KM',
    titleEn: 'Start & Finish — Parkir Timur GBK',
    titleId: 'Start & Finis — Parkir Timur GBK',
    descEn: 'Assembly area, Main Medical Tent, bag drop, Tree of Hope, and Eco Market plaza.',
    descId: 'Area kumpul, Tenda Medis Utama, penitipan tas, Tree of Hope, dan Eco Market.',
    x: 245,
    y: 350,
    category: 'both',
  },
  {
    id: 'pintu-satu',
    km: '0.9 KM',
    titleEn: 'Jalan Pintu Satu Senayan',
    titleId: 'Jalan Pintu Satu Senayan',
    descEn: '5K runners exit GBK East Gate onto Jl. Pintu Satu Senayan toward Sudirman corridor.',
    descId: 'Pelari 5K keluar melalui gerbang timur GBK menuju Jl. Pintu Satu Senayan ke arah Sudirman.',
    x: 345,
    y: 285,
    category: '5K',
  },
  {
    id: 'sudirman',
    km: '1.8 KM',
    titleEn: 'Jalan Jenderal Sudirman Corridor',
    titleId: 'Koridor Jalan Jenderal Sudirman',
    descEn: 'Northbound lane along Jakarta’s tree-lined central avenue with Water Station 1 & Medical Checkpoint.',
    descId: 'Jalur utara menyusuri jalan utama Sudirman dilengkapi Water Station 1 & Pos Medis.',
    x: 470,
    y: 200,
    category: '5K',
  },
  {
    id: 'karet-turn',
    km: '2.5 KM',
    titleEn: 'Karet / Benhil Turnaround (Before Semanggi)',
    titleId: 'Putar Balik Karet / Benhil (Sebelum Semanggi)',
    descEn: 'U-turn marshal point prior to Semanggi Interchange with hydration refill and standby ambulance.',
    descId: 'Titik putar balik sebelum Jembatan Semanggi dengan stasiun hidrasi dan ambulans siaga.',
    x: 645,
    y: 95,
    category: '5K',
  },
  {
    id: 'inner-gbk',
    km: '1.0 KM',
    titleEn: 'Inner GBK Pedestrian Loop',
    titleId: 'Jalur Pedestrian Dalam Kawasan GBK',
    descEn: 'Shaded car-free pedestrian circuit encircling the Gelora Bung Karno main stadium plaza.',
    descId: 'Sirkuit pedestrian bebas kendaraan mengelilingi area stadion utama Gelora Bung Karno.',
    x: 145,
    y: 265,
    category: '2K',
  },
];

export function RouteMap() {
  const { lang } = useApp();
  const t = getT(lang);
  const [selectedCategory, setSelectedCategory] = useState<'5K' | '2K'>('5K');
  const [showFacilities, setShowFacilities] = useState(true);
  const [activeWaypoint, setActiveWaypoint] = useState<Waypoint>(WAYPOINTS[0]);

  const visibleWaypoints = WAYPOINTS.filter(
    (w) => w.category === 'both' || w.category === selectedCategory
  );

  return (
    <div className="bg-white border border-[#173E30]/15 rounded-lg overflow-hidden">
      {/* Control Header */}
      <div className="p-5 sm:p-6 border-b border-[#173E30]/12 flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#F7F5EC]/60">
        <div>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#102B22] tracking-tight">
            {t.event.routeTitle}
          </h3>
          <p className="mt-1 text-xs font-mono text-[#E9783E] font-medium flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 shrink-0" />
            <span>{t.event.routeNotice}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex bg-[#173E30]/10 p-1 rounded-md">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('5K');
                setActiveWaypoint(WAYPOINTS[0]);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === '5K'
                  ? 'bg-[#173E30] text-white'
                  : 'text-[#102B22] hover:bg-white/60'
              }`}
            >
              GREEN RUN 5K
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('2K');
                setActiveWaypoint(WAYPOINTS[4]);
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                selectedCategory === '2K'
                  ? 'bg-[#173E30] text-white'
                  : 'text-[#102B22] hover:bg-white/60'
              }`}
            >
              GREEN WALK 2K
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowFacilities((v) => !v)}
            className={`px-3.5 py-2 text-xs font-medium rounded-md border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              showFacilities
                ? 'bg-[#102B22] text-white border-[#102B22]'
                : 'bg-white text-[#102B22] border-[#173E30]/25'
            }`}
          >
            {t.event.showFacilities}
          </button>
        </div>
      </div>

      {/* Interactive Cartographic Canvas + Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        <div className="lg:col-span-8 bg-[#102B22] relative p-4 sm:p-6">
          <svg
            viewBox="0 0 760 440"
            className="w-full h-auto block select-none"
            role="img"
            aria-label={t.event.routeTitle}
          >
            {/* Subtle cartographic grid */}
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(168,185,156,0.08)" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="760" height="440" fill="url(#grid)" />

            {/* GBK Complex Park Footprint */}
            <path
              d="M 60 190 Q 170 150 285 215 Q 325 290 275 385 Q 145 415 65 335 Z"
              fill="rgba(23, 62, 48, 0.72)"
              stroke="rgba(168,185,156,0.35)"
              strokeWidth="1.5"
            />
            <ellipse
              cx="175"
              cy="285"
              rx="48"
              ry="38"
              fill="rgba(168,185,156,0.12)"
              stroke="rgba(168,185,156,0.45)"
              strokeWidth="1.5"
            />
            <text x="175" y="289" textAnchor="middle" fill="#A8B99C" fontSize="10" fontFamily="JetBrains Mono">
              GBK STADIUM
            </text>

            {/* Major Jakarta Roads */}
            <path d="M 245 360 L 345 285 L 690 65" stroke="rgba(255,255,255,0.14)" strokeWidth="18" strokeLinecap="round" fill="none" />
            <path d="M 550 20 L 675 230" stroke="rgba(255,255,255,0.08)" strokeWidth="12" fill="none" />
            <text x="530" y="218" fill="rgba(247,245,236,0.55)" fontSize="10" fontFamily="JetBrains Mono" transform="rotate(-33 530 218)">
              JL. JENDERAL SUDIRMAN
            </text>
            <text x="275" y="348" fill="rgba(247,245,236,0.55)" fontSize="9.5" fontFamily="JetBrains Mono" transform="rotate(-36 275 348)">
              JL. PINTU SATU SENAYAN
            </text>
            <text x="612" y="155" fill="rgba(247,245,236,0.5)" fontSize="9.5" fontFamily="JetBrains Mono">
              SEMANGGI AREA
            </text>

            {/* 2K Inner GBK Route */}
            <path
              d="M 245 350 C 265 295 245 220 175 220 C 110 220 95 290 140 340 C 180 375 220 370 245 350 Z"
              fill="none"
              stroke={selectedCategory === '2K' ? '#E9783E' : 'rgba(168,185,156,0.35)'}
              strokeWidth={selectedCategory === '2K' ? '5' : '2.5'}
              strokeDasharray={selectedCategory === '2K' ? 'none' : '5 5'}
            />

            {/* 5K Senayan–Sudirman Route */}
            <path
              d="M 245 350 L 345 285 L 470 200 L 645 95 L 656 112 L 482 218 L 358 302 L 245 350"
              fill="none"
              stroke={selectedCategory === '5K' ? '#E9783E' : 'rgba(168,185,156,0.3)'}
              strokeWidth={selectedCategory === '5K' ? '5' : '2'}
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={selectedCategory === '5K' ? 'none' : '5 5'}
            />

            {/* Facility Markers */}
            {showFacilities && (
              <g>
                {/* Water Stations */}
                <circle cx="388" cy="256" r="9" fill="#0ea5e9" stroke="#102B22" strokeWidth="2" />
                <text x="388" y="259.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="JetBrains Mono">W</text>
                {selectedCategory === '5K' && (
                  <>
                    <circle cx="565" cy="145" r="9" fill="#0ea5e9" stroke="#102B22" strokeWidth="2" />
                    <text x="565" y="148.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="JetBrains Mono">W</text>
                  </>
                )}
                <circle cx="130" cy="240" r="9" fill="#0ea5e9" stroke="#102B22" strokeWidth="2" />
                <text x="130" y="243.5" textAnchor="middle" fill="#fff" fontSize="9" fontWeight="bold" fontFamily="JetBrains Mono">W</text>

                {/* Medical Stations */}
                <circle cx="430" cy="228" r="9" fill="#ef4444" stroke="#102B22" strokeWidth="2" />
                <text x="430" y="231.5" textAnchor="middle" fill="#fff" fontSize="10" fontWeight="bold" fontFamily="JetBrains Mono">+</text>

                {/* Ambulance */}
                <rect x="292" y="316" width="20" height="14" rx="3" fill="#f59e0b" stroke="#102B22" strokeWidth="2" />
                <text x="302" y="326.5" textAnchor="middle" fill="#102B22" fontSize="8.5" fontWeight="bold" fontFamily="JetBrains Mono">AMB</text>

                {/* Main Medical Tent */}
                <rect x="210" y="370" width="26" height="16" rx="3" fill="#ffffff" stroke="#ef4444" strokeWidth="2" />
                <text x="223" y="381.5" textAnchor="middle" fill="#ef4444" fontSize="8.5" fontWeight="bold" fontFamily="JetBrains Mono">MED</text>
              </g>
            )}

            {/* Interactive Waypoints */}
            {visibleWaypoints.map((wp) => {
              const isSelected = activeWaypoint.id === wp.id;
              return (
                <g
                  key={wp.id}
                  className="cursor-pointer"
                  onClick={() => setActiveWaypoint(wp)}
                >
                  <circle
                    cx={wp.x}
                    cy={wp.y}
                    r={isSelected ? 14 : 10}
                    fill={isSelected ? '#E9783E' : '#F7F5EC'}
                    stroke="#102B22"
                    strokeWidth="3"
                  />
                  <circle cx={wp.x} cy={wp.y} r="3.5" fill="#102B22" />
                </g>
              );
            })}
          </svg>

          {/* Map Legend */}
          <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] font-mono text-[#A8B99C]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3 h-1 bg-[#E9783E] inline-block" /> Active Route ({selectedCategory})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Droplets className="w-3.5 h-3.5 text-sky-400" /> Water Station (W)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <HeartPulse className="w-3.5 h-3.5 text-red-400" /> Medical (+)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Ambulance className="w-3.5 h-3.5 text-amber-400" /> Standby Ambulance
            </span>
          </div>
        </div>

        {/* Waypoint Details Sidebar */}
        <div className="lg:col-span-4 p-6 flex flex-col justify-between bg-white border-t lg:border-t-0 lg:border-l border-[#173E30]/12">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-[#173E30]/60">
              {selectedCategory === '5K' ? t.event.cat5k : t.event.cat2k}
            </p>
            <p className="mt-2 text-sm text-[#102B22]/80 leading-relaxed">
              {selectedCategory === '5K' ? t.event.route5kDesc : t.event.route2kDesc}
            </p>

            <div className="mt-6 pt-5 border-t border-[#173E30]/12">
              <div className="font-mono text-xs text-[#E9783E] font-semibold">
                {activeWaypoint.km}
              </div>
              <h4 className="mt-1 font-display text-2xl font-bold text-[#102B22]">
                {lang === 'id' ? activeWaypoint.titleId : activeWaypoint.titleEn}
              </h4>
              <p className="mt-2 text-sm text-[#102B22]/75 leading-relaxed">
                {lang === 'id' ? activeWaypoint.descId : activeWaypoint.descEn}
              </p>
            </div>
          </div>

          <div className="mt-6 pt-5 border-t border-[#173E30]/12 space-y-2">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#173E30]/60">
              Course Checkpoints
            </p>
            <div className="flex flex-col gap-1.5">
              {visibleWaypoints.map((wp) => (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => setActiveWaypoint(wp)}
                  className={`flex items-center justify-between text-left px-3 py-2 rounded text-xs transition-colors cursor-pointer ${
                    activeWaypoint.id === wp.id
                      ? 'bg-[#173E30] text-white font-medium'
                      : 'bg-[#F7F5EC] text-[#102B22] hover:bg-[#173E30]/10'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{lang === 'id' ? wp.titleId : wp.titleEn}</span>
                  </span>
                  <span className="font-mono text-[11px] shrink-0 ml-2">{wp.km}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
