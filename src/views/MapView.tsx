import React from 'react';
import { ArrowRight, Check, Copy, MapPin, Sparkles } from 'lucide-react';
import {
  AREA_MAP,
  EXPLORATION_SPOTS,
  SCENIC_AREAS,
  SITE_META,
  formatDuration,
  type AreaId,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { CaveImage } from '../components/CaveImage';

interface MapViewProps {
  state: VisitorState;
  selectedArea: AreaId | 'ALL';
  onSelectArea: (area: AreaId | 'ALL') => void;
  onOpenSpot: (spotId: string, via?: string) => void;
  onCopySpotLink: (spotId: string) => void;
  onOpenTasksForArea: () => void;
}

export const MapView: React.FC<MapViewProps> = ({
  state,
  selectedArea,
  onSelectArea,
  onOpenSpot,
  onCopySpotLink,
  onOpenTasksForArea,
}) => {
  const filteredSpots =
    selectedArea === 'ALL'
      ? EXPLORATION_SPOTS
      : EXPLORATION_SPOTS.filter((s) => s.area === selectedArea);

  const activeAreaInfo = selectedArea === 'ALL' ? null : AREA_MAP[selectedArea];

  const routePath =
    'M 110 220 C 165 220, 195 135, 255 135 S 365 205, 425 205 S 525 120, 590 120 S 685 210, 745 210 S 835 140, 890 140';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice/10 pb-5">
        <div>
          <div className="text-xs text-ink-muted">六大景区 · 探索地图示意图</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">从迎宾到呈祥</h1>
          <p className="mt-2 text-sm text-ink-secondary max-w-2xl leading-relaxed">
            点击地图节点或下方景区切换按钮查看探索点。每个点位均可生成专属直达链接，方便二维码印刷或分享给同行伙伴。
          </p>
        </div>
        <div className="text-sm text-ink-muted tabular-nums shrink-0">
          已探索 <span className="text-ice font-semibold">{state.visitedSpots.length}</span> / {EXPLORATION_SPOTS.length} 点位
        </div>
      </div>

      {/* Interactive SVG Route Map */}
      <section className="cave-surface rounded-2xl p-4 sm:p-6 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2 text-xs text-ink-muted">
            <MapPin className="h-4 w-4 text-ice" />
            <span>溶洞主游览动线示意图（非精确比例测绘）</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectArea('ALL')}
              className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                selectedArea === 'ALL'
                  ? 'bg-ice text-[#040A14]'
                  : 'text-ink-secondary hover:text-ink hover:bg-ice/10'
              }`}
            >
              全部 6 区
            </button>
            {SCENIC_AREAS.map((area) => (
              <button
                key={area.id}
                type="button"
                onClick={() => onSelectArea(area.id)}
                className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedArea === area.id
                    ? 'bg-ice text-[#040A14]'
                    : 'text-ink-secondary hover:text-ink hover:bg-ice/10'
                }`}
              >
                {area.short}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full overflow-x-auto rounded-xl border border-ice/10 bg-[#040A14]/70">
          <svg
            viewBox="0 0 1000 320"
            className="w-full min-w-[640px] h-auto block"
            role="img"
            aria-label="梅山龙宫六大景区探索动线图"
          >
            <defs>
              <linearGradient id="caveRouteGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#7DE8FF" stopOpacity="0.85" />
                <stop offset="65%" stopColor="#43C6E8" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#E9C07E" stopOpacity="0.9" />
              </linearGradient>
              <radialGradient id="caveGlowA" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#7DE8FF" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#7DE8FF" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Subtle geological contour lines */}
            <path
              d="M -20 265 Q 240 205, 500 245 T 1020 190"
              fill="none"
              stroke="rgba(125,232,255,0.06)"
              strokeWidth="1"
            />
            <path
              d="M -20 95 Q 280 45, 560 95 T 1020 65"
              fill="none"
              stroke="rgba(125,232,255,0.06)"
              strokeWidth="1"
            />
            <path
              d="M -20 165 Q 260 115, 540 165 T 1020 120"
              fill="none"
              stroke="rgba(233,192,126,0.05)"
              strokeWidth="1"
            />

            {/* Main cavern ribbon glow */}
            <path
              d={routePath}
              fill="none"
              stroke="rgba(125,232,255,0.12)"
              strokeWidth="28"
              strokeLinecap="round"
            />
            <path
              d={routePath}
              fill="none"
              stroke="url(#caveRouteGrad)"
              strokeWidth="3"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />

            <text x="58" y="268" fill="#7E97AE" fontSize="11">入口</text>
            <text x="916" y="106" fill="#E9C07E" fontSize="11">出口方向</text>

            {/* Area nodes */}
            {SCENIC_AREAS.map((area) => {
              const isSelected = selectedArea === area.id;
              const areaSpots = EXPLORATION_SPOTS.filter((s) => s.area === area.id);
              const doneSpots = areaSpots.filter((s) => state.visitedSpots.includes(s.id)).length;
              const hasSeal = state.unlockedSeals.includes(area.id);
              const accent = hasSeal ? '#E9C07E' : isSelected ? '#7DE8FF' : '#43C6E8';

              return (
                <g
                  key={area.id}
                  onClick={() => onSelectArea(isSelected ? 'ALL' : area.id)}
                  className="cursor-pointer"
                  role="button"
                  tabIndex={0}
                  aria-label={`${area.name}，已探索 ${doneSpots}/${areaSpots.length}`}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectArea(isSelected ? 'ALL' : area.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle cx={area.mapX} cy={area.mapY} r="44" fill="url(#caveGlowA)" />
                  )}
                  <circle
                    cx={area.mapX}
                    cy={area.mapY}
                    r={isSelected ? 24 : 19}
                    fill={isSelected ? '#0E2440' : '#071223'}
                    stroke={accent}
                    strokeWidth={isSelected ? 2.5 : 1.5}
                  />
                  <text
                    x={area.mapX}
                    y={area.mapY + 5}
                    textAnchor="middle"
                    fill={hasSeal ? '#E9C07E' : '#DCE9F5'}
                    fontSize="14"
                    fontFamily="Noto Serif SC, serif"
                    fontWeight="600"
                  >
                    {area.sealChar}
                  </text>
                  <text
                    x={area.mapX}
                    y={area.mapY + 46}
                    textAnchor="middle"
                    fill={isSelected ? '#DCE9F5' : '#B7CBDD'}
                    fontSize="13"
                    fontWeight={isSelected ? '600' : '500'}
                  >
                    {area.name}
                  </text>
                  <text
                    x={area.mapX}
                    y={area.mapY + 63}
                    textAnchor="middle"
                    fill={doneSpots === areaSpots.length ? '#5BE0B0' : '#7E97AE'}
                    fontSize="11"
                  >
                    {doneSpots}/{areaSpots.length} 点位{hasSeal ? ' · 已集印' : ''}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </section>

      {/* Active Area Spotlight */}
      {activeAreaInfo && (
        <section className="overflow-hidden rounded-2xl border border-ice/16 bg-[#071223] grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="md:col-span-5 relative min-h-[200px]">
            <CaveImage
              src={activeAreaInfo.image}
              alt={activeAreaInfo.name}
              className="h-full w-full"
              imgClassName="md:h-full"
              fallbackLabel={activeAreaInfo.name}
            />
          </div>
          <div className="md:col-span-7 p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                <span>第 0{activeAreaInfo.order} 景区</span>
                <span aria-hidden="true">·</span>
                <span className="text-gold">数字印记「{activeAreaInfo.sealChar}」</span>
              </div>
              <h2 className="mt-2 font-serif text-2xl font-semibold text-ink">{activeAreaInfo.name}</h2>
              <p className="mt-2 text-sm text-ink-secondary leading-relaxed">{activeAreaInfo.desc}</p>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onOpenTasksForArea}
                className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-medium text-gold hover:bg-gold/20 transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>{state.unlockedSeals.includes(activeAreaInfo.id) ? '查看本区任务' : '答题点亮本区印记'}</span>
              </button>
              <button
                type="button"
                onClick={() => onSelectArea('ALL')}
                className="text-sm text-ink-muted hover:text-ink transition-colors cursor-pointer px-2 py-2"
              >
                显示全部点位
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Spot Cards Grid */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-ice/10 pb-3">
          <h2 className="font-serif text-xl font-semibold text-ink">
            {activeAreaInfo ? `${activeAreaInfo.name} · 探索点` : '全部 12 个探索点'}
          </h2>
          <span className="text-xs text-ink-muted tabular-nums">{filteredSpots.length} 个点位</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredSpots.map((spot) => {
            const area = AREA_MAP[spot.area];
            const visited = state.visitedSpots.includes(spot.id);
            return (
              <article
                key={spot.id}
                className="cave-surface rounded-xl p-5 flex flex-col justify-between hover:border-ice/35 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted tabular-nums">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono text-ice">{spot.id}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{area.name}</span>
                    </div>
                    {visited && (
                      <span className="text-ok inline-flex items-center gap-0.5 shrink-0">
                        <Check className="h-3.5 w-3.5" /> 已打卡
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 text-lg font-semibold text-ink">{spot.name}</h3>
                  <p className="mt-1.5 text-sm text-ink-secondary leading-relaxed line-clamp-2">
                    {spot.intro}
                  </p>
                  <div className="mt-3 text-xs text-ink-muted">
                    {spot.tags.join(' · ')} · 建议停留 {formatDuration(spot.duration)}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-ice/10 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSpot(spot.id, '景区地图')}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-ice hover:text-ink transition-colors cursor-pointer"
                  >
                    <span>进入探索</span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onCopySpotLink(spot.id)}
                    className="inline-flex items-center gap-1 text-xs text-ink-muted hover:text-ink transition-colors cursor-pointer py-1 px-2 rounded-md hover:bg-ice/5"
                    title="复制直达链接"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>复制链接</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-ink-muted">{SITE_META.caveNote}</p>
    </div>
  );
};
