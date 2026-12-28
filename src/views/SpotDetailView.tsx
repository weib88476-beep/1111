import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Volume2,
  Square,
  Sparkles,
  Bookmark,
  Copy,
  Check,
  ArrowRight,
} from 'lucide-react';
import {
  AREA_MAP,
  EXPLORATION_SPOTS,
  TASKS_PARENT,
  TASKS_YOUTH,
  formatDuration,
  type ExplorationSpot,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { CaveImage } from '../components/CaveImage';

interface SpotDetailViewProps {
  spot: ExplorationSpot;
  state: VisitorState;
  onBack: () => void;
  onToggleFavorite: (spotId: string) => void;
  onAskAI: (spot: ExplorationSpot) => void;
  onGoToTasks: () => void;
  onCopyLink: (spotId: string) => void;
  onOpenSpot: (spotId: string, via?: string) => void;
  onNotify: (msg: string) => void;
}

export const SpotDetailView: React.FC<SpotDetailViewProps> = ({
  spot,
  state,
  onBack,
  onToggleFavorite,
  onAskAI,
  onGoToTasks,
  onCopyLink,
  onOpenSpot,
  onNotify,
}) => {
  const [speaking, setSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState(1);

  const area = AREA_MAP[spot.area];
  const isFav = state.favoriteSpots.includes(spot.id);
  const isDone = state.visitedSpots.includes(spot.id);
  const tasksPool = state.role === 'youth' ? TASKS_YOUTH : TASKS_PARENT;
  const relatedTask = tasksPool.find((t) => t.area === spot.area);
  const sealUnlocked = state.unlockedSeals.includes(spot.area);

  const spotIndex = EXPLORATION_SPOTS.findIndex((s) => s.id === spot.id);
  const nextSpot = spotIndex >= 0 && spotIndex < EXPLORATION_SPOTS.length - 1 ? EXPLORATION_SPOTS[spotIndex + 1] : null;

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  useEffect(() => {
    return () => stopSpeech();
  }, [spot.id]);

  const toggleSpeech = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onNotify('当前浏览器不支持语音合成朗读。');
      return;
    }
    if (speaking) {
      stopSpeech();
      return;
    }

    const parts = [
      `${spot.name}。`,
      spot.intro,
      spot.geo ? `地质知识：${spot.geo}` : '',
      spot.culture ? `梅山文化：${spot.culture}` : '',
    ].filter(Boolean);

    const utter = new SpeechSynthesisUtterance(parts.join(' '));
    utter.lang = 'zh-CN';
    utter.rate = speechRate;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
    setSpeaking(true);
  };

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm text-ink-secondary hover:text-ink transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>返回上一页</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onCopyLink(spot.id)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-ice/20 bg-[#071223] px-3 py-1.5 text-xs text-ink-secondary hover:text-ink hover:border-ice/40 transition-colors cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            <span>复制直达链接</span>
          </button>
          <button
            type="button"
            onClick={() => onToggleFavorite(spot.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
              isFav
                ? 'border-gold/50 bg-gold/12 text-gold'
                : 'border-ice/20 bg-[#071223] text-ink-secondary hover:text-ink'
            }`}
          >
            <Bookmark className="h-3.5 w-3.5" fill={isFav ? 'currentColor' : 'none'} />
            <span>{isFav ? '已收藏' : '收藏点位'}</span>
          </button>
        </div>
      </div>

      {/* Hero Photo & Primary Info */}
      <section className="relative overflow-hidden rounded-2xl border border-ice/16 bg-[#071223]">
        <div className="relative h-64 sm:h-80 lg:h-96 w-full">
          <CaveImage
            src={spot.image}
            alt={spot.name}
            className="h-full w-full"
            fallbackLabel={spot.name}
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040A14]/92 via-[#040A14]/35 to-transparent" />
          <span className="absolute top-4 right-4 text-[11px] text-ink/80">
            示意图片 · 非景区实拍
          </span>
          <div className="absolute bottom-6 left-6 right-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-ink-secondary tabular-nums">
              <span className="font-mono text-ice">{spot.id}</span>
              <span aria-hidden="true">·</span>
              <span>{area.name}</span>
              <span aria-hidden="true">·</span>
              <span>建议停留 {formatDuration(spot.duration)}</span>
              {isDone && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-ok inline-flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> 已打卡记录
                  </span>
                </>
              )}
            </div>
            <h1 className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-ink balance-text">
              {spot.name}
            </h1>
            <p className="mt-1.5 text-xs text-ink-muted">{spot.tags.join(' · ')}</p>
          </div>
        </div>
      </section>

      {/* Main Content + Side Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          <article className="cave-surface rounded-2xl p-6">
            <h2 className="text-sm font-semibold text-ice tracking-wide">景观介绍</h2>
            <p className="mt-3 text-base text-ink leading-[1.8] max-w-prose">{spot.intro}</p>
            <div className="mt-4 pt-3 border-t border-ice/10 text-xs text-ink-muted">
              所属景区：{area.name} · 亲子友好 · 只看不摸
            </div>
          </article>

          {spot.geo && (
            <article className="cave-surface rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-ice tracking-wide">地质知识</h2>
              <p className="mt-3 text-base text-ink-secondary leading-[1.8] max-w-prose">{spot.geo}</p>
              <p className="mt-4 pt-3 border-t border-ice/10 text-xs text-ink-muted">
                科普内容为通用喀斯特地质知识，不代表本景点的具体测年数据。
              </p>
            </article>
          )}

          {spot.culture && (
            <article className="cave-surface-gold rounded-2xl p-6">
              <h2 className="text-sm font-semibold text-gold tracking-wide">
                梅山文化 · {spot.cultureType || '民俗'}
              </h2>
              <p className="mt-3 text-base text-ink-secondary leading-[1.8] max-w-prose">{spot.culture}</p>
              <p className="mt-4 pt-3 border-t border-gold/15 text-xs text-ink-muted">
                民俗背景与民间传说，不作为史实；具体版本以景区讲解与地方资料为准。
              </p>
            </article>
          )}
        </div>

        {/* Utility Rail */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="cave-surface rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-semibold text-ink">探索互动</h2>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={toggleSpeech}
                className={`w-full inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors cursor-pointer ${
                  speaking
                    ? 'border border-ice bg-ice/15 text-ice'
                    : 'border border-ice/25 bg-[#040A14]/70 text-ink hover:border-ice/50'
                }`}
              >
                {speaking ? <Square className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                <span>{speaking ? '停止语音讲解' : '播放语音讲解'}</span>
              </button>

              <div className="flex items-center justify-between text-xs text-ink-muted px-1">
                <span>朗读语速</span>
                <div className="inline-flex gap-1">
                  {[0.85, 1, 1.2].map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => setSpeechRate(rate)}
                      className={`px-2 py-1 rounded text-xs tabular-nums cursor-pointer ${
                        speechRate === rate ? 'bg-ice/20 text-ice' : 'hover:text-ink'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAskAI(spot)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-ice px-4 py-3 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors cursor-pointer"
              >
                <Sparkles className="h-4 w-4" />
                <span>AI 深度探索此点位</span>
              </button>
            </div>

            <p className="text-xs text-ink-muted leading-relaxed">
              语音讲解由浏览器语音合成朗读当前点位图文；离线状态下亦可正常使用。
            </p>
          </div>

          {relatedTask && (
            <div className="cave-surface-gold rounded-2xl p-5">
              <div className="flex items-center justify-between text-xs text-gold">
                <span>相关探索任务</span>
                <span>{sealUnlocked ? `已获「${relatedTask.seal}」印` : `可点亮「${relatedTask.seal}」印`}</span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-ink">{relatedTask.title}</h3>
              <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">{relatedTask.desc}</p>
              <button
                type="button"
                onClick={onGoToTasks}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-gold hover:text-ink transition-colors cursor-pointer"
              >
                <span>{sealUnlocked ? '回顾任务' : '前往答题'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}

          {nextSpot && (
            <button
              type="button"
              onClick={() => onOpenSpot(nextSpot.id, '动线下一站')}
              className="w-full cave-surface rounded-xl p-4 text-left hover:border-ice/40 transition-colors flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="min-w-0">
                <div className="text-xs text-ink-muted">沿动线下一站 · {nextSpot.id}</div>
                <div className="mt-0.5 text-sm font-medium text-ink truncate">{nextSpot.name}</div>
              </div>
              <ArrowRight className="h-4 w-4 text-ice shrink-0" />
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};
