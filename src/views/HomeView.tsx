import React, { useState } from 'react';
import {
  Compass,
  QrCode,
  Camera,
  MessageSquare,
  Download,
  ArrowRight,
  Bookmark,
  Check,
  Wifi,
  WifiOff,
  Users,
  GraduationCap,
} from 'lucide-react';
import {
  EXPLORATION_SPOTS,
  KNOWLEDGE_CARDS,
  SCENIC_AREAS,
  SITE_META,
  formatDuration,
  type AreaId,
  type ViewId,
  type VisitorRole,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { CaveImage } from '../components/CaveImage';
import { SealWall } from '../components/SealWall';

interface HomeViewProps {
  state: VisitorState;
  onNavigate: (view: ViewId) => void;
  onOpenSpot: (spotId: string, via?: string) => void;
  onOpenArea: (area: AreaId) => void;
  onSetRole: (role: VisitorRole) => void;
  onToggleFavKnowledge: (cardId: string) => void;
  onToggleNetworkMode: () => void;
  onQuickJumpCode: (code: string) => string | null;
}

export const HomeView: React.FC<HomeViewProps> = ({
  state,
  onNavigate,
  onOpenSpot,
  onOpenArea,
  onSetRole,
  onToggleFavKnowledge,
  onToggleNetworkMode,
  onQuickJumpCode,
}) => {
  const [quickCode, setQuickCode] = useState('');
  const [codeError, setCodeError] = useState('');

  const visitedCount = state.visitedSpots.length;
  const taskCount = state.completedTaskIds.length;
  const sealCount = state.unlockedSeals.length;
  const totalPct = Math.round(((visitedCount / EXPLORATION_SPOTS.length) * 0.5 + (sealCount / 6) * 0.5) * 100);

  const recommendedSpots = EXPLORATION_SPOTS.slice(0, 4);
  const dailyCards = KNOWLEDGE_CARDS.slice(0, 3);

  const handleCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const err = onQuickJumpCode(quickCode);
    if (err) {
      setCodeError(err);
    } else {
      setCodeError('');
      setQuickCode('');
    }
  };

  return (
    <div className="space-y-10 md:space-y-12">
      {/* Hero Section — Balanced 2-Column Split on Desktop */}
      <section className="relative overflow-hidden rounded-2xl border border-ice/14 bg-[#071223]">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          {/* Copy & Actions */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-between relative z-10">
            <div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-ink-muted">
                <span>湖南新化 · 梅山龙宫景区</span>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onToggleNetworkMode}
                  className={`inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    state.networkMode === 'online' ? 'text-ok hover:text-ink' : 'text-gold hover:text-ink'
                  }`}
                >
                  {state.networkMode === 'online' ? (
                    <Wifi className="h-3.5 w-3.5" />
                  ) : (
                    <WifiOff className="h-3.5 w-3.5" />
                  )}
                  <span>{state.networkMode === 'online' ? '在线真 AI 模式' : '洞内离线模式'}</span>
                </button>
              </div>

              <h1 className="mt-4 font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-ink balance-text leading-[1.18]">
                {SITE_META.name}
              </h1>
              <p className="mt-3 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-xl">
                {SITE_META.slogan}。{SITE_META.sloganSub}。
              </p>

              {/* Entry Role Switcher */}
              <div className="mt-6">
                <span className="block text-xs text-ink-muted mb-2">选择你的探索视角（同步联动 AI 讲解与任务难度）</span>
                <div className="inline-flex rounded-lg border border-ice/15 bg-[#040A14]/70 p-1">
                  <button
                    type="button"
                    onClick={() => onSetRole('parent')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      state.role === 'parent'
                        ? 'bg-ice text-[#040A14]'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <Users className="h-3.5 w-3.5" />
                    <span>亲子研学</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetRole('youth')}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      state.role === 'youth'
                        ? 'bg-gold text-[#040A14]'
                        : 'text-ink-secondary hover:text-ink'
                    }`}
                  >
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>青年挑战</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('map')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-ice px-5 py-3 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors whitespace-nowrap cursor-pointer"
                >
                  <Compass className="h-4 w-4" strokeWidth={2} />
                  <span>开始探索</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('scan')}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-ice/25 bg-[#0B1B31]/80 px-5 py-3 text-sm font-medium text-ink hover:border-ice/50 hover:text-ice transition-colors whitespace-nowrap cursor-pointer"
                >
                  <QrCode className="h-4 w-4" strokeWidth={1.8} />
                  <span>扫码 / NFC 进入</span>
                </button>
              </div>

              {/* Direct Spot Code Entry Bar */}
              <form onSubmit={handleCodeSubmit} className="pt-2 border-t border-ice/10">
                <div className="flex items-center gap-2 max-w-md">
                  <input
                    type="text"
                    value={quickCode}
                    onChange={(e) => {
                      setQuickCode(e.target.value.toUpperCase());
                      if (codeError) setCodeError('');
                    }}
                    placeholder="输入探索牌编号直达，如 MG-A01"
                    maxLength={8}
                    aria-label="输入探索牌编号"
                    className="min-w-0 flex-1 rounded-lg border border-ice/18 bg-[#040A14]/75 px-3.5 py-2.5 text-sm font-mono text-ink placeholder:font-sans placeholder:text-ink-muted/80 focus:border-ice focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg border border-ice/25 bg-[#0E2440] px-4 py-2.5 text-sm font-medium text-ice hover:bg-ice hover:text-[#040A14] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    直达
                  </button>
                </div>
                {codeError ? (
                  <p className="mt-1.5 text-xs text-bad">{codeError}</p>
                ) : (
                  <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
                    12 个探索点 · 6 大景区 · 6 枚数字印记 · 游客即开即用免登录
                  </p>
                )}
              </form>
            </div>
          </div>

          {/* Visual Showcase */}
          <div className="lg:col-span-6 relative min-h-[260px] lg:min-h-full">
            <CaveImage
              src={SITE_META.heroImage}
              alt="梅山龙宫地下河与溶洞示意图"
              className="h-full w-full"
              imgClassName="lg:h-full"
              fallbackLabel="梅山龙宫 · 洞天示意视觉"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071223] via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#071223] lg:via-[#071223]/25 lg:to-transparent" />
            <span className="absolute bottom-3 right-4 text-[11px] text-ink/75 drop-shadow">
              示意视觉 · 非景区实拍
            </span>
          </div>
        </div>
      </section>

      {/* Multi-Action Utility & Progress Strip */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
        <button
          type="button"
          onClick={() => onNavigate('vision')}
          className="md:col-span-3 cave-surface rounded-xl p-5 text-left hover:border-ice/40 transition-colors flex flex-col justify-between cursor-pointer"
        >
          <Camera className="h-5 w-5 text-ice" strokeWidth={1.8} />
          <div className="mt-4">
            <h2 className="text-base font-semibold text-ink">AI 拍照识景</h2>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
              拍摄洞内岩石，读懂形态与成因
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('chat')}
          className="md:col-span-3 cave-surface rounded-xl p-5 text-left hover:border-ice/40 transition-colors flex flex-col justify-between cursor-pointer"
        >
          <MessageSquare className="h-5 w-5 text-gold" strokeWidth={1.8} />
          <div className="mt-4">
            <h2 className="text-base font-semibold text-ink">AI 探索助手</h2>
            <p className="mt-1 text-xs text-ink-muted leading-relaxed">
              地质、景观、文化、亲子四种讲解
            </p>
          </div>
        </button>

        <div className="md:col-span-6 cave-surface rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-sm font-semibold text-ink">我的探索进度</h2>
              <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
                {visitedCount === 0 && sealCount === 0 ? '尚未开始 · 可随时扫码或点地图出发' : `已完成总进度 ${totalPct}%`}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('offline')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/35 bg-gold/10 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/20 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{state.offlinePack.downloaded ? '离线包已就绪' : '离线资源包'}</span>
            </button>
          </div>

          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#040A14]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-ice to-gold transition-all duration-300"
              style={{ width: `${Math.max(2, totalPct)}%` }}
            />
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 text-left">
            <button type="button" onClick={() => onNavigate('map')} className="cursor-pointer group">
              <div className="text-lg font-semibold text-ink tabular-nums group-hover:text-ice transition-colors">
                {visitedCount}/12
              </div>
              <div className="text-xs text-ink-muted">探索点打卡</div>
            </button>
            <button type="button" onClick={() => onNavigate('tasks')} className="cursor-pointer group">
              <div className="text-lg font-semibold text-ink tabular-nums group-hover:text-ice transition-colors">
                {taskCount}/6
              </div>
              <div className="text-xs text-ink-muted">探索任务</div>
            </button>
            <button type="button" onClick={() => onNavigate('tasks')} className="cursor-pointer group">
              <div className="text-lg font-semibold text-gold tabular-nums group-hover:text-ink transition-colors">
                {sealCount}/6
              </div>
              <div className="text-xs text-ink-muted">数字印记</div>
            </button>
          </div>
        </div>
      </section>

      {/* Six Scenic Areas */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b border-ice/10 pb-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-ink">六大景区</h2>
            <p className="mt-1 text-sm text-ink-muted">按游览动线从迎宾到呈祥，点击进入对应区域探索点</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="inline-flex items-center gap-1 text-sm text-ice hover:text-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>查看地图</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {SCENIC_AREAS.map((area) => {
            const areaSpots = EXPLORATION_SPOTS.filter((s) => s.area === area.id);
            const doneCount = areaSpots.filter((s) => state.visitedSpots.includes(s.id)).length;
            const hasSeal = state.unlockedSeals.includes(area.id);
            return (
              <button
                key={area.id}
                type="button"
                onClick={() => onOpenArea(area.id)}
                className="group overflow-hidden rounded-xl border border-ice/12 bg-[#071223]/90 text-left hover:border-ice/40 transition-colors cursor-pointer flex flex-col"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <CaveImage
                    src={area.image}
                    alt={area.name}
                    className="h-full w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-105"
                    fallbackLabel={area.name}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#071223]/90 via-transparent to-transparent" />
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                      <span>0{area.order}.</span>
                      <span>{areaSpots.length} 个点位</span>
                      <span aria-hidden="true">·</span>
                      <span className={hasSeal ? 'text-gold' : ''}>
                        {hasSeal ? `已获「${area.sealChar}」印` : `印记 ${area.sealChar}`}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-ink group-hover:text-ice transition-colors">
                      {area.name}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted leading-relaxed">{area.desc}</p>
                  </div>
                  <div className="mt-3 pt-3 border-t border-ice/8 flex items-center justify-between text-xs text-ink-secondary tabular-nums">
                    <span>已打卡 {doneCount}/{areaSpots.length}</span>
                    <span className="text-ice inline-flex items-center gap-1">
                      进入景区 <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recommended Spots + Digital Seals Side-by-Side */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-baseline justify-between border-b border-ice/10 pb-3">
            <h2 className="font-serif text-xl font-semibold text-ink">推荐探索点</h2>
            <span className="text-xs text-ink-muted">点击查看图文、语音与任务</span>
          </div>
          <div className="divide-y divide-ice/10">
            {recommendedSpots.map((spot) => {
              const visited = state.visitedSpots.includes(spot.id);
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onOpenSpot(spot.id, '首页推荐')}
                  className="w-full py-4 flex items-center justify-between gap-4 text-left hover:bg-ice/[0.03] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-ink-muted tabular-nums">
                      <span className="font-mono text-ice">{spot.id}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDuration(spot.duration)}</span>
                      {visited && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-ok inline-flex items-center gap-0.5">
                            <Check className="h-3 w-3" /> 已探索
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-1 text-base font-medium text-ink truncate">{spot.name}</div>
                    <p className="mt-0.5 text-sm text-ink-muted line-clamp-1">{spot.intro}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-muted shrink-0" />
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-baseline justify-between border-b border-ice/10 pb-3">
            <h2 className="font-serif text-xl font-semibold text-ink">数字印记收藏墙</h2>
            <button
              type="button"
              onClick={() => onNavigate('tasks')}
              className="text-xs text-gold hover:text-ink transition-colors cursor-pointer"
            >
              去答题集印 ›
            </button>
          </div>
          <div className="cave-surface-gold rounded-xl p-5">
            <SealWall
              unlockedSeals={state.unlockedSeals}
              onSelectArea={(area) => onOpenArea(area)}
            />
            <p className="mt-4 text-xs text-ink-muted leading-relaxed">
              每个景区设有一道探索任务（支持亲子与青年两种难度），答对即可点亮对应数字印记，记录自动保存在本机。
            </p>
          </div>
        </div>
      </section>

      {/* Daily Knowledge Cards */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-ice/10 pb-3">
          <h2 className="font-serif text-xl font-semibold text-ink">今日推荐知识</h2>
          <span className="text-xs text-ink-muted">
            当前视角：{state.role === 'parent' ? '亲子通俗版' : '青年科普版'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {dailyCards.map((card) => {
            const fav = state.favoriteKnowledge.includes(card.id);
            return (
              <article key={card.id} className="cave-surface rounded-xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs text-ink-muted">
                      <span className={card.type === '科学' ? 'text-ice' : 'text-gold'}>{card.type}</span>
                      <span aria-hidden="true">·</span>
                      <span>{card.src}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleFavKnowledge(card.id)}
                      aria-label={fav ? '取消收藏知识卡' : '收藏知识卡'}
                      className={`p-1.5 -mr-1.5 rounded-md cursor-pointer transition-colors ${
                        fav ? 'text-gold' : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      <Bookmark className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h3 className="mt-2 text-base font-semibold text-ink">{card.title}</h3>
                  <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                    {state.role === 'parent' ? card.kid : card.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <p className="text-xs text-ink-muted leading-relaxed max-w-3xl">
        {SITE_META.caveNote}
      </p>
    </div>
  );
};
