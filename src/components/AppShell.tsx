import React from 'react';
import { Home, Compass, Sparkles, User, QrCode, ArrowLeft } from 'lucide-react';
import type { ViewId } from '../data/dragonPalaceData';

interface AppShellProps {
  currentView: ViewId;
  onNavigate: (view: ViewId) => void;
  onBack?: () => void;
  canGoBack?: boolean;
  toast: string | null;
  children: React.ReactNode;
}

const DESKTOP_NAV_ITEMS: Array<{ id: ViewId; label: string; match: ViewId[] }> = [
  { id: 'home', label: '总览', match: ['home'] },
  { id: 'map', label: '地图', match: ['map', 'spot'] },
  { id: 'chat', label: 'AI 助手', match: ['chat', 'vision'] },
  { id: 'tasks', label: '任务', match: ['tasks'] },
  { id: 'mine', label: '档案', match: ['mine', 'offline'] },
];

const MOBILE_TABS: Array<{ id: ViewId; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }>; match: ViewId[] }> = [
  { id: 'home', label: '首页', icon: Home, match: ['home'] },
  { id: 'map', label: '探索', icon: Compass, match: ['map', 'spot', 'scan', 'tasks'] },
  { id: 'chat', label: 'AI 助手', icon: Sparkles, match: ['chat', 'vision'] },
  { id: 'mine', label: '我的', icon: User, match: ['mine', 'offline'] },
];

const MOBILE_TITLES: Record<ViewId, string> = {
  home: '洞见龙宫',
  map: '探索地图',
  scan: '扫码与直达',
  spot: '探索点详情',
  vision: 'AI 拍照识景',
  chat: 'AI 探索助手',
  tasks: '探索任务',
  offline: '离线探索包',
  mine: '我的档案',
};

export const AppShell: React.FC<AppShellProps> = ({
  currentView,
  onNavigate,
  onBack,
  canGoBack,
  toast,
  children,
}) => {
  return (
    <div className="relative min-h-dvh flex flex-col">
      {/* Desktop Top Bar — Strictly 3 Zones */}
      <header className="sticky top-0 z-40 hidden md:flex items-center justify-between gap-8 border-b border-ice/10 bg-[#040A14]/82 px-6 lg:px-10 h-16 backdrop-blur-md">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-serif text-xl font-semibold tracking-wide text-ink whitespace-nowrap shrink-0 cursor-pointer hover:text-ice transition-colors"
        >
          洞见龙宫
        </button>

        <nav className="flex items-center gap-7 lg:gap-9" aria-label="主导航">
          {DESKTOP_NAV_ITEMS.map((item) => {
            const active = item.match.includes(currentView);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'text-ice' : 'text-ink-secondary hover:text-ink'
                }`}
              >
                {item.label}
                <span
                  className={`absolute bottom-0 left-0 right-0 h-px bg-ice transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onNavigate('scan')}
          className="inline-flex items-center gap-2 rounded-lg bg-ice px-4 py-2 text-sm font-semibold text-[#040A14] hover:bg-[#9BEFFF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <QrCode className="h-4 w-4" strokeWidth={2} />
          <span>编号直达</span>
        </button>
      </header>

      {/* Mobile Compact Header (≤ 52px) */}
      <header className="sticky top-0 z-40 flex md:hidden items-center justify-between gap-3 border-b border-ice/10 bg-[#040A14]/85 px-4 h-[52px] pt-safe backdrop-blur-md">
        <div className="flex items-center gap-2 min-w-0">
          {canGoBack && onBack && currentView !== 'home' ? (
            <button
              type="button"
              onClick={onBack}
              aria-label="返回"
              className="flex h-10 w-10 -ml-2 items-center justify-center rounded-lg text-ink hover:text-ice cursor-pointer shrink-0"
            >
              <ArrowLeft className="h-5 w-5" strokeWidth={1.8} />
            </button>
          ) : null}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`truncate whitespace-nowrap text-left cursor-pointer ${
              currentView === 'home' ? 'font-serif text-lg font-semibold text-ink' : 'text-[15px] font-semibold text-ink'
            }`}
          >
            {MOBILE_TITLES[currentView]}
          </button>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('scan')}
          aria-label="扫码或编号直达"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-ice/25 bg-[#0B1B31]/90 px-3 text-xs font-medium text-ice whitespace-nowrap shrink-0 cursor-pointer"
        >
          <QrCode className="h-3.5 w-3.5" strokeWidth={1.8} />
          <span>扫码</span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 pt-5 pb-24 md:pt-8 md:pb-16">
        <div key={currentView} className="view-enter">
          {children}
        </div>
      </main>

      {/* Desktop Quiet Footer */}
      <footer className="hidden md:block border-t border-ice/10 bg-[#040A14]/60">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-6 flex items-center justify-between gap-6 text-xs text-ink-muted">
          <p className="leading-relaxed">
            湖南新化 · 梅山龙宫景区「洞见龙宫」全端网页版 · 洞穴画面为示意视觉，非景区实拍
          </p>
          <div className="flex items-center gap-6 shrink-0">
            <button type="button" onClick={() => onNavigate('offline')} className="hover:text-ink transition-colors whitespace-nowrap cursor-pointer">
              离线资源包
            </button>
            <button type="button" onClick={() => onNavigate('scan')} className="hover:text-ink transition-colors whitespace-nowrap cursor-pointer">
              扫码 / 编号入口
            </button>
            <button type="button" onClick={() => onNavigate('tasks')} className="hover:text-ink transition-colors whitespace-nowrap cursor-pointer">
              任务与印记
            </button>
          </div>
        </div>
      </footer>

      {/* Mobile Bottom Tab Bar (60px) */}
      <nav
        aria-label="底部导航"
        className="fixed bottom-0 left-0 right-0 z-40 grid grid-cols-4 md:hidden border-t border-ice/12 bg-[#050C17]/92 pb-safe backdrop-blur-md h-[60px]"
      >
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = tab.match.includes(currentView);
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center gap-1 min-h-[44px] cursor-pointer transition-colors ${
                active ? 'text-ice' : 'text-ink-muted'
              }`}
            >
              <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.1 : 1.7} />
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Lightweight Toast Notification */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed left-1/2 bottom-20 md:bottom-8 z-50 -translate-x-1/2 rounded-lg border border-ice/30 bg-[#0B1B31]/95 px-4 py-2.5 text-sm text-ink shadow-xl backdrop-blur-md whitespace-nowrap"
        >
          {toast}
        </div>
      )}
    </div>
  );
};
