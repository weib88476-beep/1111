import React, { useState } from 'react';
import {
  Wifi,
  WifiOff,
  Download,
  RefreshCw,
  Trash2,
  CheckCircle2,
  XCircle,
  Bookmark,
} from 'lucide-react';
import {
  EXPLORATION_SPOTS,
  KNOWLEDGE_CARDS,
  SCENIC_AREAS,
  SITE_META,
  TASKS_PARENT,
  TASKS_YOUTH,
  type NetworkMode,
} from '../data/dragonPalaceData';
import type { VisitorState } from '../lib/storage';

interface OfflineViewProps {
  state: VisitorState;
  onSetNetworkMode: (mode: NetworkMode) => void;
  onDownloadPack: () => Promise<void>;
  onClearPack: () => Promise<void>;
  onSyncPending: () => void;
  onToggleFavKnowledge: (id: string) => void;
  onNotify: (msg: string) => void;
}

export const OfflineView: React.FC<OfflineViewProps> = ({
  state,
  onSetNetworkMode,
  onDownloadPack,
  onClearPack,
  onSyncPending,
  onToggleFavKnowledge,
  onNotify,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState(state.offlinePack.downloaded ? 100 : 0);

  const handleDownload = async () => {
    setDownloading(true);
    setProgress(18);
    window.setTimeout(() => setProgress(54), 200);
    window.setTimeout(() => setProgress(86), 440);
    window.setTimeout(async () => {
      await onDownloadPack();
      setProgress(100);
      setDownloading(false);
    }, 680);
  };

  const handleCheckUpdate = () => {
    onNotify(`当前离线包 ${SITE_META.version} 已是最新版本。`);
  };

  const cacheSummary = [
    { name: '六大景区图文导览', count: `${SCENIC_AREAS.length} 个景区` },
    { name: '探索点详细介绍与地质科普', count: `${EXPLORATION_SPOTS.length} 个点位` },
    { name: '亲子与青年科普知识卡', count: `${KNOWLEDGE_CARDS.length} 张卡片` },
    { name: '互动探索任务与印记规则', count: `${TASKS_PARENT.length + TASKS_YOUTH.length} 道题目` },
  ];

  return (
    <div className="space-y-8">
      <div className="border-b border-ice/10 pb-5">
        <div className="text-xs text-ink-muted">弱网保障 · 本地 IndexedDB + localStorage 缓存</div>
        <h1 className="mt-1 font-serif text-3xl font-semibold text-ink">进洞前，先装好离线包</h1>
        <p className="mt-2 text-sm text-ink-secondary max-w-2xl leading-relaxed">
          溶洞内信号不稳定。提前缓存后，无网也能顺畅查看探索点图文、知识卡片、浏览器语音朗读与任务印记；离线产生的记录将在联网后同步。
        </p>
      </div>

      {/* Mode Switch Banner */}
      <section className="cave-surface rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="inline-flex rounded-lg border border-ice/18 bg-[#040A14]/75 p-1 self-start">
            <button
              type="button"
              onClick={() => onSetNetworkMode('online')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                state.networkMode === 'online' ? 'bg-ok text-[#040A14]' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <Wifi className="h-3.5 w-3.5" />
              <span>在线模式</span>
            </button>
            <button
              type="button"
              onClick={() => onSetNetworkMode('offline')}
              className={`inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                state.networkMode === 'offline' ? 'bg-gold text-[#040A14]' : 'text-ink-secondary hover:text-ink'
              }`}
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span>离线模式</span>
            </button>
          </div>

          <p className="text-xs text-ink-secondary">
            {state.networkMode === 'online'
              ? '当前在线：可使用实时 AI 识景与 AI 探索助手。'
              : '当前离线：仅使用本地已缓存图文、知识卡与预置问答检索。'}
          </p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Package Download Card */}
        <section className="lg:col-span-6 cave-surface-gold rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-ink">梅山龙宫 · 离线资源包</h2>
              <p className="mt-1 text-xs text-ink-secondary leading-relaxed">
                包含全部景区图文文本、知识卡、双难度任务与本地问答索引。
              </p>
            </div>
            <span className="text-sm font-mono text-gold tabular-nums shrink-0">
              {state.offlinePack.sizeKB} KB
            </span>
          </div>

          <div className="space-y-2">
            <div className="h-2 w-full overflow-hidden rounded-full bg-[#040A14]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-ice to-gold transition-all duration-300"
                style={{ width: `${state.offlinePack.downloaded ? 100 : progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-xs text-ink-muted tabular-nums">
              <span>{state.offlinePack.downloaded ? '已缓存至本机' : downloading ? '正在写入本机存储…' : '未下载'}</span>
              <span>{state.offlinePack.downloaded ? '100%' : `${progress}%`}</span>
            </div>
          </div>

          <button
            type="button"
            disabled={downloading}
            onClick={handleDownload}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-gold px-4 py-3 text-sm font-semibold text-[#040A14] hover:bg-[#F3D199] disabled:opacity-60 transition-colors cursor-pointer"
          >
            <Download className="h-4 w-4" />
            <span>{state.offlinePack.downloaded ? '重新更新离线资源包' : '下载离线资源包'}</span>
          </button>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleCheckUpdate}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ice/20 py-2 text-xs text-ink-secondary hover:text-ink transition-colors cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>检查更新</span>
            </button>
            <button
              type="button"
              disabled={!state.offlinePack.downloaded}
              onClick={async () => {
                await onClearPack();
                setProgress(0);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ice/20 py-2 text-xs text-ink-secondary hover:text-bad hover:border-bad/40 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>清理缓存</span>
            </button>
          </div>

          <div className="text-xs text-ink-muted tabular-nums">
            版本 {state.offlinePack.version}
            {state.offlinePack.updatedAt
              ? ` · 更新于 ${new Date(state.offlinePack.updatedAt).toLocaleString('zh-CN', { hour12: false })}`
              : ' · 尚未下载'}
          </div>
        </section>

        {/* Capability Boundaries & Pending Sync */}
        <section className="lg:col-span-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="cave-surface rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-ok">
                <CheckCircle2 className="h-4 w-4" />
                <span>离线可用</span>
              </div>
              <ul className="space-y-1.5 text-xs text-ink-secondary leading-relaxed">
                <li>12 个探索点图文与语音朗读</li>
                <li>10 张双版本科普知识卡片</li>
                <li>亲子 / 青年任务与印记点亮</li>
                <li>本地知识库问答检索与档案</li>
              </ul>
            </div>

            <div className="cave-surface rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-bad">
                <XCircle className="h-4 w-4" />
                <span>需要联网</span>
              </div>
              <ul className="space-y-1.5 text-xs text-ink-secondary leading-relaxed">
                <li>实时 AI 拍照多模态识景</li>
                <li>自由提问 AI 深度解答</li>
                <li>在线内容版本更新检测</li>
                <li>离线任务队列状态同步</li>
              </ul>
            </div>
          </div>

          <div className="cave-surface rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-sm font-semibold text-ink">待同步队列</h3>
              <p className="mt-1 text-xs text-ink-muted tabular-nums">
                {state.pendingSync.length === 0
                  ? '暂无待同步记录。'
                  : `当前有 ${state.pendingSync.length} 条离线探索/任务记录待确认同步。`}
              </p>
            </div>
            <button
              type="button"
              disabled={state.pendingSync.length === 0 || state.networkMode === 'offline'}
              onClick={onSyncPending}
              className="rounded-lg border border-ice/30 bg-[#0B1B31] px-4 py-2 text-xs font-medium text-ice hover:bg-ice hover:text-[#040A14] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              立即同步
            </button>
          </div>

          <div className="cave-surface rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-ink">资源包明细</h3>
            <div className="divide-y divide-ice/10">
              {cacheSummary.map((item) => (
                <div key={item.name} className="py-2 flex items-center justify-between text-xs">
                  <span className="text-ink-secondary">{item.name}</span>
                  <span className="font-mono text-ink tabular-nums">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Offline Knowledge Cards Library */}
      <section className="space-y-4">
        <div className="flex items-baseline justify-between border-b border-ice/10 pb-3">
          <h2 className="font-serif text-xl font-semibold text-ink">预置知识卡片库</h2>
          <span className="text-xs text-ink-muted tabular-nums">共 {KNOWLEDGE_CARDS.length} 张 · 离线亦可浏览</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {KNOWLEDGE_CARDS.map((card) => {
            const fav = state.favoriteKnowledge.includes(card.id);
            return (
              <article key={card.id} className="cave-surface rounded-xl p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>
                      <span className={card.type === '科学' ? 'text-ice' : 'text-gold'}>{card.type}</span> · {card.src}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleFavKnowledge(card.id)}
                      aria-label={fav ? '取消收藏' : '收藏'}
                      className={`p-1 cursor-pointer ${fav ? 'text-gold' : 'text-ink-muted hover:text-ink'}`}
                    >
                      <Bookmark className="h-4 w-4" fill={fav ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                  <h3 className="mt-1.5 text-sm font-semibold text-ink">{card.title}</h3>
                  <p className="mt-1.5 text-xs text-ink-secondary leading-relaxed">
                    {state.role === 'parent' ? card.kid : card.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
