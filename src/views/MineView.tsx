import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  Download,
  HardDrive,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  EXPLORATION_SPOTS,
  KNOWLEDGE_CARDS,
  SCENIC_AREAS,
  getExplorerLevel,
  type ViewId,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';
import { SealWall } from '../components/SealWall';

interface MineViewProps {
  state: VisitorState;
  onNavigate: (view: ViewId) => void;
  onOpenSpot: (spotId: string, via?: string) => void;
  onToggleFavKnowledge: (cardId: string) => void;
  onResetProgress: () => void;
  onNotify: (msg: string) => void;
}

export const MineView: React.FC<MineViewProps> = ({
  state,
  onNavigate,
  onOpenSpot,
  onToggleFavKnowledge,
  onResetProgress,
  onNotify,
}) => {
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const sealCount = state.unlockedSeals.length;
  const level = getExplorerLevel(sealCount);
  const visitedCount = state.visitedSpots.length;
  const pct = Math.round(((visitedCount / EXPLORATION_SPOTS.length) * 0.5 + (sealCount / 6) * 0.5) * 100);

  const favSpots = EXPLORATION_SPOTS.filter((s) => state.favoriteSpots.includes(s.id));
  const favKnowledge = KNOWLEDGE_CARDS.filter((k) => state.favoriteKnowledge.includes(k.id));

  const generateSouvenirPoster = () => {
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onNotify('当前浏览器无法绘制纪念册图片。');
      return;
    }

    // Background deep abyss gradient
    const bg = ctx.createLinearGradient(0, 0, 0, 1280);
    bg.addColorStop(0, '#07162B');
    bg.addColorStop(0.55, '#040A14');
    bg.addColorStop(1, '#091A30');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 900, 1280);

    // Subtle radial lights
    const glow1 = ctx.createRadialGradient(220, 220, 20, 220, 220, 420);
    glow1.addColorStop(0, 'rgba(125,232,255,0.18)');
    glow1.addColorStop(1, 'rgba(125,232,255,0)');
    ctx.fillStyle = glow1;
    ctx.fillRect(0, 0, 900, 1280);

    const glow2 = ctx.createRadialGradient(700, 920, 20, 700, 920, 380);
    glow2.addColorStop(0, 'rgba(233,192,126,0.16)');
    glow2.addColorStop(1, 'rgba(233,192,126,0)');
    ctx.fillStyle = glow2;
    ctx.fillRect(0, 0, 900, 1280);

    // Outer frame
    ctx.strokeStyle = 'rgba(233,192,126,0.45)';
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, 816, 1196);
    ctx.strokeStyle = 'rgba(125,232,255,0.18)';
    ctx.lineWidth = 1;
    ctx.strokeRect(56, 56, 788, 1168);

    // Header text
    ctx.fillStyle = '#7DE8FF';
    ctx.font = '500 22px sans-serif';
    ctx.fillText('湖南新化 · 梅山龙宫景区', 96, 130);

    ctx.fillStyle = '#DCE9F5';
    ctx.font = '700 68px serif';
    ctx.fillText('洞见龙宫', 96, 220);

    ctx.fillStyle = '#E9C07E';
    ctx.font = '500 28px serif';
    ctx.fillText('个人探索纪念册', 96, 272);

    // Divider
    ctx.strokeStyle = 'rgba(125,232,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(96, 315);
    ctx.lineTo(804, 315);
    ctx.stroke();

    // Visitor info
    ctx.fillStyle = '#7E97AE';
    ctx.font = '400 20px sans-serif';
    ctx.fillText('探索者身份', 96, 378);
    ctx.fillText('游客编号', 460, 378);

    ctx.fillStyle = '#DCE9F5';
    ctx.font = '600 36px serif';
    ctx.fillText(level.name, 96, 428);

    ctx.fillStyle = '#7DE8FF';
    ctx.font = '500 30px monospace';
    ctx.fillText(state.visitorId, 460, 428);

    // Stats block
    const stats = [
      { label: '已打卡点位', val: `${visitedCount} / 12` },
      { label: '已完成任务', val: `${state.completedTaskIds.length} / 6` },
      { label: '点亮数字印记', val: `${sealCount} / 6` },
    ];
    stats.forEach((st, i) => {
      const x = 96 + i * 244;
      ctx.fillStyle = 'rgba(11,27,49,0.78)';
      ctx.fillRect(x, 488, 220, 130);
      ctx.strokeStyle = 'rgba(125,232,255,0.2)';
      ctx.strokeRect(x, 488, 220, 130);
      ctx.fillStyle = i === 2 ? '#E9C07E' : '#DCE9F5';
      ctx.font = '700 42px monospace';
      ctx.fillText(st.val, x + 24, 558);
      ctx.fillStyle = '#7E97AE';
      ctx.font = '400 18px sans-serif';
      ctx.fillText(st.label, x + 24, 594);
    });

    // Seal wall title
    ctx.fillStyle = '#DCE9F5';
    ctx.font = '600 26px serif';
    ctx.fillText('六大景区数字印记', 96, 695);

    SCENIC_AREAS.forEach((area, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const cx = 210 + col * 240;
      const cy = 815 + row * 185;
      const unlocked = state.unlockedSeals.includes(area.id);

      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.fillStyle = unlocked ? 'rgba(233,192,126,0.16)' : 'rgba(7,18,35,0.75)';
      ctx.fill();
      ctx.lineWidth = unlocked ? 3 : 1.5;
      ctx.strokeStyle = unlocked ? '#E9C07E' : 'rgba(126,151,174,0.4)';
      ctx.stroke();

      ctx.fillStyle = unlocked ? '#E9C07E' : '#7E97AE';
      ctx.font = '600 44px serif';
      ctx.textAlign = 'center';
      ctx.fillText(area.sealChar, cx, cy + 16);

      ctx.font = '500 18px sans-serif';
      ctx.fillStyle = unlocked ? '#DCE9F5' : '#7E97AE';
      ctx.fillText(area.name, cx, cy + 84);
    });
    ctx.textAlign = 'left';

    // Footer disclaimer
    ctx.strokeStyle = 'rgba(233,192,126,0.22)';
    ctx.beginPath();
    ctx.moveTo(96, 1110);
    ctx.lineTo(804, 1110);
    ctx.stroke();

    ctx.fillStyle = '#B7CBDD';
    ctx.font = '400 20px sans-serif';
    ctx.fillText(`生成日期：${new Date().toLocaleDateString('zh-CN')} · 本地保存 · 免登录探索`, 96, 1152);
    ctx.fillStyle = '#7E97AE';
    ctx.font = '400 16px sans-serif';
    ctx.fillText('注：本纪念册为浏览器本地绘制的示意视觉，不代表景区实景拍摄与官方凭证。', 96, 1188);

    const url = canvas.toDataURL('image/png');
    setPosterUrl(url);
    onNotify('个人探索纪念册已生成，可点击下方按钮下载保存。');
  };

  return (
    <div className="space-y-8">
      <canvas ref={canvasRef} className="hidden" />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-ice/10 pb-5">
        <div>
          <div className="text-xs text-ink-muted">匿名游客会话 · 数据仅保存在本机浏览器</div>
          <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">我的龙宫探索档案</h1>
        </div>
        <button
          type="button"
          onClick={generateSouvenirPoster}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#F3D199] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
        >
          <Download className="h-4 w-4" />
          <span>生成个人探索纪念册</span>
        </button>
      </div>

      {/* Visitor ID Card + Stats */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-7 cave-surface-gold rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-gold/60 bg-gold/12 font-serif text-2xl font-semibold text-gold">
                洞
              </div>
              <div>
                <div className="text-xs text-gold">{level.name} · {level.desc}</div>
                <h2 className="mt-0.5 text-xl font-semibold text-ink">匿名探索者</h2>
                <p className="mt-0.5 text-xs font-mono text-ink-muted tabular-nums">
                  编号 {state.visitorId} · 本机生成
                </p>
              </div>
            </div>
            <div className="text-right tabular-nums shrink-0">
              <div className="text-2xl font-semibold text-gold">{sealCount}/6</div>
              <div className="text-xs text-ink-muted">数字印记</div>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#040A14]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ice to-gold transition-all duration-300"
                style={{ width: `${Math.max(2, pct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
              <span>总探索进度 {pct}%</span>
              <span>已探索 {visitedCount}/12 点位</span>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => onNavigate('map')}
            className="cave-surface rounded-2xl p-5 text-left hover:border-ice/40 transition-colors cursor-pointer"
          >
            <div className="text-3xl font-semibold text-ink tabular-nums">{visitedCount}</div>
            <div className="mt-1 text-xs text-ink-muted">已探索点位</div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('tasks')}
            className="cave-surface rounded-2xl p-5 text-left hover:border-ice/40 transition-colors cursor-pointer"
          >
            <div className="text-3xl font-semibold text-ink tabular-nums">{state.completedTaskIds.length}</div>
            <div className="mt-1 text-xs text-ink-muted">已完成任务</div>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('offline')}
            className="col-span-2 cave-surface rounded-2xl p-5 text-left hover:border-ice/40 transition-colors flex items-center justify-between gap-4 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <HardDrive className="h-5 w-5 text-gold shrink-0" />
              <div>
                <div className="text-sm font-semibold text-ink">
                  离线资源包：{state.offlinePack.downloaded ? '已就绪' : '未下载'}
                </div>
                <div className="text-xs text-ink-muted mt-0.5">
                  {state.offlinePack.downloaded
                    ? '洞内无信号时也可顺畅浏览图文与知识卡'
                    : '建议进洞前前往提前缓存'}
                </div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-ink-muted shrink-0" />
          </button>
        </div>
      </section>

      {/* Generated Souvenir Preview */}
      {posterUrl && (
        <section className="cave-surface-gold rounded-2xl p-6 flex flex-col md:flex-row items-center gap-6">
          <img
            src={posterUrl}
            alt="洞见龙宫个人探索纪念册"
            className="w-56 sm:w-64 rounded-xl border border-gold/30 shadow-2xl"
          />
          <div className="space-y-3 text-center md:text-left">
            <h2 className="font-serif text-2xl font-semibold text-ink">你的探索纪念册已生成</h2>
            <p className="text-sm text-ink-secondary leading-relaxed max-w-md">
              记录了你的探索者等级（{level.name}）、游客编号（{state.visitorId}）、打卡点位与六枚数字印记状态。
            </p>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 pt-1">
              <a
                href={posterUrl}
                download={`洞见龙宫纪念册_${state.visitorId}.png`}
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-[#040A14] hover:bg-[#F3D199] transition-colors"
              >
                <Download className="h-4 w-4" />
                <span>下载 PNG 图片</span>
              </a>
              <button
                type="button"
                onClick={() => setPosterUrl(null)}
                className="rounded-lg border border-ice/20 px-4 py-2.5 text-sm text-ink-secondary hover:text-ink transition-colors cursor-pointer"
              >
                收起预览
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Seals Wall */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-ice/10 pb-2">
          <h2 className="font-serif text-xl font-semibold text-ink">数字印记</h2>
          <button type="button" onClick={() => onNavigate('tasks')} className="text-xs text-gold hover:text-ink cursor-pointer">
            去完成任务 ›
          </button>
        </div>
        <div className="cave-surface rounded-2xl p-5">
          <SealWall unlockedSeals={state.unlockedSeals} />
        </div>
      </section>

      {/* Favorites & History */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-ice/10 pb-2">
            <h2 className="font-serif text-xl font-semibold text-ink">收藏的探索点</h2>
            <span className="text-xs text-ink-muted tabular-nums">{favSpots.length} 个</span>
          </div>
          {favSpots.length === 0 ? (
            <p className="text-sm text-ink-muted py-4">暂未收藏探索点，浏览点位详情时可点击右上角收藏。</p>
          ) : (
            <div className="divide-y divide-ice/10">
              {favSpots.map((spot) => (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => onOpenSpot(spot.id, '我的收藏')}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-ice/[0.03] px-2 -mx-2 rounded-lg cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-mono text-ice">{spot.id}</div>
                    <div className="text-sm font-medium text-ink truncate">{spot.name}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-muted shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-baseline justify-between border-b border-ice/10 pb-2">
            <h2 className="font-serif text-xl font-semibold text-ink">收藏的知识卡片</h2>
            <span className="text-xs text-ink-muted tabular-nums">{favKnowledge.length} 张</span>
          </div>
          {favKnowledge.length === 0 ? (
            <p className="text-sm text-ink-muted py-4">暂未收藏知识卡片，在首页或离线包页面点击书签即可收藏。</p>
          ) : (
            <div className="space-y-3">
              {favKnowledge.map((card) => (
                <div key={card.id} className="cave-surface rounded-xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-ink-muted">{card.type} · {card.src}</div>
                    <div className="mt-1 text-sm font-medium text-ink">{card.title}</div>
                    <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                      {state.role === 'parent' ? card.kid : card.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleFavKnowledge(card.id)}
                    aria-label="取消收藏"
                    className="text-gold p-1 cursor-pointer shrink-0"
                  >
                    <Bookmark className="h-4 w-4" fill="currentColor" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* History */}
      <section className="space-y-3">
        <div className="flex items-baseline justify-between border-b border-ice/10 pb-2">
          <h2 className="font-serif text-xl font-semibold text-ink">探索历史</h2>
          <span className="text-xs text-ink-muted">最近 10 条</span>
        </div>
        {state.history.length === 0 ? (
          <p className="text-sm text-ink-muted py-3">尚未产生探索足迹。</p>
        ) : (
          <div className="divide-y divide-ice/10">
            {state.history.slice(0, 10).map((h, idx) => {
              const spot = EXPLORATION_SPOTS.find((s) => s.id === h.spotId);
              if (!spot) return null;
              return (
                <button
                  key={`${h.spotId}-${idx}`}
                  type="button"
                  onClick={() => onOpenSpot(spot.id, '探索历史')}
                  className="w-full py-3 flex items-center justify-between gap-4 text-left hover:bg-ice/[0.03] px-2 -mx-2 rounded-lg cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-ink-muted tabular-nums">
                      <span className="font-mono text-ice">{spot.id}</span> · 入口：{h.via} ·{' '}
                      {new Date(h.visitedAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', hour12: false })}
                    </div>
                    <div className="text-sm text-ink font-medium truncate mt-0.5">{spot.name}</div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-muted shrink-0" />
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Local Data Reset */}
      <section className="pt-4 border-t border-ice/10 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-ink-muted">
          所有档案数据仅保存在本机浏览器，不上传手机号或个人隐私。
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 text-xs text-ink-muted hover:text-bad transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>清空本机探索记录</span>
          </button>
        ) : (
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setPosterUrl(null);
                setConfirmReset(false);
              }}
              className="inline-flex items-center gap-1 rounded-md border border-bad/50 bg-bad/15 px-3 py-1.5 text-xs font-medium text-bad cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>确认清空</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-md px-3 py-1.5 text-xs text-ink-secondary hover:text-ink cursor-pointer"
            >
              取消
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
