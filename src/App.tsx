import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EXPLORATION_SPOTS,
  KNOWLEDGE_CARDS,
  SCENIC_AREAS,
  SITE_META,
  TASKS_PARENT,
  TASKS_YOUTH,
  type AreaId,
  type ChatModeId,
  type ExplorationSpot,
  type NetworkMode,
  type ViewId,
  type VisitorRole,
} from './data/dragonPalaceData';
import {
  clearOfflineBundle,
  createInitialState,
  loadVisitorState,
  saveOfflineBundle,
  saveVisitorState,
  type VisitorState,
} from './lib/storage';
import { AppShell } from './components/AppShell';
import { HomeView } from './views/HomeView';
import { MapView } from './views/MapView';
import { ScanView } from './views/ScanView';
import { SpotDetailView } from './views/SpotDetailView';
import { VisionView } from './views/VisionView';
import { ChatView } from './views/ChatView';
import { TasksView } from './views/TasksView';
import { OfflineView } from './views/OfflineView';
import { MineView } from './views/MineView';

const VALID_VIEWS: ViewId[] = ['home', 'map', 'scan', 'spot', 'vision', 'chat', 'tasks', 'offline', 'mine'];
const VALID_AREAS: AreaId[] = ['A', 'B', 'C', 'D', 'E', 'F'];
const VALID_CHAT_MODES: ChatModeId[] = ['geo', 'view', 'culture', 'family'];

function readInitialRoute() {
  const params = new URLSearchParams(window.location.search);
  const rawView = params.get('view') as ViewId | null;
  const rawSpot = (params.get('spot') || params.get('code') || '').trim().toUpperCase();
  const rawArea = (params.get('area') || '').trim().toUpperCase() as AreaId;
  const rawRole = params.get('role');
  const rawMode = params.get('mode');
  const rawChatMode = params.get('chatMode') as ChatModeId | null;

  const matchedSpot = rawSpot ? EXPLORATION_SPOTS.find((s) => s.id === rawSpot) : undefined;
  let initialView: ViewId = 'home';
  if (matchedSpot) {
    initialView = 'spot';
  } else if (rawView && VALID_VIEWS.includes(rawView)) {
    initialView = rawView;
  } else if (rawArea && VALID_AREAS.includes(rawArea)) {
    initialView = 'map';
  }

  return {
    view: initialView,
    spotId: matchedSpot ? matchedSpot.id : null,
    area: rawArea && VALID_AREAS.includes(rawArea) ? rawArea : ('ALL' as AreaId | 'ALL'),
    role: rawRole === 'youth' || rawRole === 'parent' ? (rawRole as VisitorRole) : null,
    networkMode: rawMode === 'offline' || rawMode === 'online' ? (rawMode as NetworkMode) : null,
    chatMode: rawChatMode && VALID_CHAT_MODES.includes(rawChatMode) ? rawChatMode : ('geo' as ChatModeId),
    enteredViaParam: Boolean(matchedSpot || rawView || rawArea),
  };
}

export default function App() {
  const initialRoute = useRef(readInitialRoute()).current;

  const [state, setState] = useState<VisitorState>(() => ({
    ...createInitialState(),
    ...(initialRoute.role ? { role: initialRoute.role } : {}),
    ...(initialRoute.networkMode ? { networkMode: initialRoute.networkMode } : {}),
  }));
  const [hydrated, setHydrated] = useState(false);

  const [currentView, setCurrentView] = useState<ViewId>(initialRoute.view);
  const [historyStack, setHistoryStack] = useState<ViewId[]>([]);
  const [activeSpotId, setActiveSpotId] = useState<string | null>(initialRoute.spotId);
  const [selectedArea, setSelectedArea] = useState<AreaId | 'ALL'>(initialRoute.area);
  const [chatMode, setChatMode] = useState<ChatModeId>(initialRoute.chatMode);
  const [chatSpotContext, setChatSpotContext] = useState<ExplorationSpot | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Load persisted state from IndexedDB / localStorage on mount
  useEffect(() => {
    let active = true;
    loadVisitorState().then((loaded) => {
      if (!active) return;
      const merged: VisitorState = {
        ...loaded,
        ...(initialRoute.role ? { role: initialRoute.role } : {}),
        ...(initialRoute.networkMode ? { networkMode: initialRoute.networkMode } : {}),
      };
      if (initialRoute.spotId) {
        if (!merged.visitedSpots.includes(initialRoute.spotId)) {
          merged.visitedSpots = [...merged.visitedSpots, initialRoute.spotId];
        }
        merged.history = [
          { spotId: initialRoute.spotId, visitedAt: Date.now(), via: '直达链接' },
          ...merged.history.filter((h) => h.spotId !== initialRoute.spotId),
        ].slice(0, 10);
      }
      setState(merged);
      setHydrated(true);
      if (initialRoute.spotId) {
        notify(`已通过直达链接进入探索点 ${initialRoute.spotId}`);
      }
    });
    return () => {
      active = false;
    };
  }, [initialRoute.networkMode, initialRoute.role, initialRoute.spotId, notify]);

  // Persist visitor state changes
  useEffect(() => {
    if (!hydrated) return;
    saveVisitorState(state);
  }, [state, hydrated]);

  // Sync URL query params for shareable deep links
  useEffect(() => {
    const params = new URLSearchParams();
    if (currentView !== 'home') {
      params.set('view', currentView);
    }
    if (currentView === 'spot' && activeSpotId) {
      params.set('spot', activeSpotId);
    }
    if (currentView === 'map' && selectedArea !== 'ALL') {
      params.set('area', selectedArea);
    }
    if (currentView === 'chat' && chatMode !== 'geo') {
      params.set('chatMode', chatMode);
    }
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}`;
    if (window.location.pathname + window.location.search !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [currentView, activeSpotId, selectedArea, chatMode]);

  const navigate = useCallback(
    (next: ViewId) => {
      if (next !== currentView) {
        setHistoryStack((prev) => [...prev.slice(-8), currentView]);
        setCurrentView(next);
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
    },
    [currentView],
  );

  const handleBack = useCallback(() => {
    setHistoryStack((prev) => {
      if (prev.length === 0) {
        setCurrentView('home');
        return prev;
      }
      const next = prev[prev.length - 1];
      setCurrentView(next);
      return prev.slice(0, -1);
    });
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, []);

  const handleOpenSpot = useCallback(
    (spotId: string, via = '站内探索') => {
      const spot = EXPLORATION_SPOTS.find((s) => s.id === spotId);
      if (!spot) return;

      setActiveSpotId(spot.id);
      setState((prev) => {
        const visited = prev.visitedSpots.includes(spot.id)
          ? prev.visitedSpots
          : [...prev.visitedSpots, spot.id];
        const nextHistory = [
          { spotId: spot.id, visitedAt: Date.now(), via },
          ...prev.history.filter((h) => h.spotId !== spot.id),
        ].slice(0, 10);
        const pendingSync =
          prev.networkMode === 'offline' && !prev.visitedSpots.includes(spot.id)
            ? [
                ...prev.pendingSync,
                { type: 'spot_visit' as const, label: `探索点 ${spot.id}`, createdAt: Date.now() },
              ]
            : prev.pendingSync;
        return { ...prev, visitedSpots: visited, history: nextHistory, pendingSync };
      });
      navigate('spot');
    },
    [navigate],
  );

  const handleOpenArea = useCallback(
    (area: AreaId) => {
      setSelectedArea(area);
      navigate('map');
    },
    [navigate],
  );

  const handleSetRole = useCallback(
    (role: VisitorRole) => {
      setState((prev) => ({ ...prev, role }));
      notify(role === 'parent' ? '已切换为亲子研学视角' : '已切换为青年挑战视角');
    },
    [notify],
  );

  const handleSetNetworkMode = useCallback(
    (mode: NetworkMode) => {
      setState((prev) => ({ ...prev, networkMode: mode }));
      notify(mode === 'online' ? '已切回在线真 AI 模式' : '已切换为洞内离线模式');
    },
    [notify],
  );

  const handleToggleNetworkMode = useCallback(() => {
    setState((prev) => {
      const next: NetworkMode = prev.networkMode === 'online' ? 'offline' : 'online';
      notify(next === 'online' ? '已切回在线真 AI 模式' : '已切换为洞内离线模式');
      return { ...prev, networkMode: next };
    });
  }, [notify]);

  const handleQuickJumpCode = useCallback(
    (rawCode: string): string | null => {
      const cleaned = rawCode.trim().toUpperCase();
      if (!cleaned) return '请输入探索牌编号，例如 MG-A01';
      const found = EXPLORATION_SPOTS.find((s) => s.id === cleaned);
      if (!found) return '未匹配到编号，可选范围：MG-A01 至 MG-F02';
      handleOpenSpot(found.id, '首页直达');
      return null;
    },
    [handleOpenSpot],
  );

  const handleCopySpotLink = useCallback(
    async (spotId: string) => {
      const url = `${window.location.origin}${window.location.pathname}?spot=${encodeURIComponent(spotId)}`;
      try {
        await navigator.clipboard.writeText(url);
        notify(`已复制 ${spotId} 直达链接`);
      } catch {
        notify(`直达参数：?spot=${spotId}`);
      }
    },
    [notify],
  );

  const handleToggleFavoriteSpot = useCallback(
    (spotId: string) => {
      setState((prev) => {
        const exists = prev.favoriteSpots.includes(spotId);
        const favoriteSpots = exists
          ? prev.favoriteSpots.filter((id) => id !== spotId)
          : [...prev.favoriteSpots, spotId];
        notify(exists ? '已取消收藏该探索点' : '已收藏该探索点');
        return { ...prev, favoriteSpots };
      });
    },
    [notify],
  );

  const handleToggleFavKnowledge = useCallback(
    (cardId: string) => {
      setState((prev) => {
        const exists = prev.favoriteKnowledge.includes(cardId);
        const favoriteKnowledge = exists
          ? prev.favoriteKnowledge.filter((id) => id !== cardId)
          : [...prev.favoriteKnowledge, cardId];
        notify(exists ? '已取消收藏知识卡' : '已收藏知识卡');
        return { ...prev, favoriteKnowledge };
      });
    },
    [notify],
  );

  const handleCompleteTask = useCallback(
    (taskId: string, area: AreaId, title: string) => {
      setState((prev) => {
        const alreadyDone = prev.completedTaskIds.includes(taskId);
        const completedTaskIds = alreadyDone
          ? prev.completedTaskIds
          : [...prev.completedTaskIds, taskId];
        const unlockedSeals = prev.unlockedSeals.includes(area)
          ? prev.unlockedSeals
          : [...prev.unlockedSeals, area];
        const pendingSync =
          prev.networkMode === 'offline' && !alreadyDone
            ? [
                ...prev.pendingSync,
                { type: 'task_done' as const, label: `完成任务「${title}」`, createdAt: Date.now() },
              ]
            : prev.pendingSync;
        if (!prev.unlockedSeals.includes(area)) {
          notify(`答对了，点亮数字印记「${SCENIC_AREAS.find((a) => a.id === area)?.sealChar || ''}」`);
        } else {
          notify('回答正确！');
        }
        return { ...prev, completedTaskIds, unlockedSeals, pendingSync };
      });
    },
    [notify],
  );

  const handleDownloadPack = useCallback(async () => {
    const bundle = {
      version: SITE_META.version,
      downloadedAt: Date.now(),
      areas: SCENIC_AREAS,
      spots: EXPLORATION_SPOTS,
      knowledge: KNOWLEDGE_CARDS,
      tasksParent: TASKS_PARENT,
      tasksYouth: TASKS_YOUTH,
    };
    await saveOfflineBundle(bundle);
    setState((prev) => ({
      ...prev,
      offlinePack: {
        ...prev.offlinePack,
        downloaded: true,
        version: SITE_META.version,
        updatedAt: Date.now(),
      },
    }));
    notify('离线资源包已缓存至本机');
  }, [notify]);

  const handleClearPack = useCallback(async () => {
    await clearOfflineBundle();
    setState((prev) => ({
      ...prev,
      offlinePack: {
        ...prev.offlinePack,
        downloaded: false,
        updatedAt: null,
      },
    }));
    notify('已清理本地离线资源包缓存');
  }, [notify]);

  const handleSyncPending = useCallback(() => {
    setState((prev) => {
      const count = prev.pendingSync.length;
      if (count > 0) {
        notify(`已确认同步 ${count} 条离线记录`);
      }
      return { ...prev, pendingSync: [] };
    });
  }, [notify]);

  const handleResetProgress = useCallback(() => {
    clearOfflineBundle();
    setState(createInitialState());
    notify('已清空本机探索记录并生成新游客编号');
  }, [notify]);

  const handleAskAIForSpot = useCallback(
    (spot: ExplorationSpot) => {
      setChatSpotContext(spot);
      setChatMode(spot.culture && !spot.geo ? 'culture' : 'geo');
      navigate('chat');
    },
    [navigate],
  );

  const activeSpot = activeSpotId
    ? EXPLORATION_SPOTS.find((s) => s.id === activeSpotId) || EXPLORATION_SPOTS[0]
    : EXPLORATION_SPOTS[0];

  return (
    <AppShell
      currentView={currentView}
      onNavigate={navigate}
      onBack={handleBack}
      canGoBack={historyStack.length > 0 || currentView !== 'home'}
      toast={toast}
    >
      {currentView === 'home' && (
        <HomeView
          state={state}
          onNavigate={navigate}
          onOpenSpot={handleOpenSpot}
          onOpenArea={handleOpenArea}
          onSetRole={handleSetRole}
          onToggleFavKnowledge={handleToggleFavKnowledge}
          onToggleNetworkMode={handleToggleNetworkMode}
          onQuickJumpCode={handleQuickJumpCode}
        />
      )}

      {currentView === 'map' && (
        <MapView
          state={state}
          selectedArea={selectedArea}
          onSelectArea={setSelectedArea}
          onOpenSpot={handleOpenSpot}
          onCopySpotLink={handleCopySpotLink}
          onOpenTasksForArea={() => navigate('tasks')}
        />
      )}

      {currentView === 'scan' && (
        <ScanView
          state={state}
          onOpenSpot={handleOpenSpot}
          onCopySpotLink={handleCopySpotLink}
          onNotify={notify}
        />
      )}

      {currentView === 'spot' && (
        <SpotDetailView
          spot={activeSpot}
          state={state}
          onBack={handleBack}
          onToggleFavorite={handleToggleFavoriteSpot}
          onAskAI={handleAskAIForSpot}
          onGoToTasks={() => navigate('tasks')}
          onCopyLink={handleCopySpotLink}
          onOpenSpot={handleOpenSpot}
          onNotify={notify}
        />
      )}

      {currentView === 'vision' && (
        <VisionView
          state={state}
          onOpenSpot={handleOpenSpot}
          onNavigate={navigate}
          onSwitchOnline={() => handleSetNetworkMode('online')}
        />
      )}

      {currentView === 'chat' && (
        <ChatView
          state={state}
          mode={chatMode}
          spotContext={chatSpotContext}
          onChangeMode={setChatMode}
          onSetRole={handleSetRole}
          onClearContext={() => setChatSpotContext(null)}
          onToggleNetworkMode={handleToggleNetworkMode}
          onNavigate={navigate}
        />
      )}

      {currentView === 'tasks' && (
        <TasksView
          state={state}
          onSetRole={handleSetRole}
          onCompleteTask={handleCompleteTask}
        />
      )}

      {currentView === 'offline' && (
        <OfflineView
          state={state}
          onSetNetworkMode={handleSetNetworkMode}
          onDownloadPack={handleDownloadPack}
          onClearPack={handleClearPack}
          onSyncPending={handleSyncPending}
          onToggleFavKnowledge={handleToggleFavKnowledge}
          onNotify={notify}
        />
      )}

      {currentView === 'mine' && (
        <MineView
          state={state}
          onNavigate={navigate}
          onOpenSpot={handleOpenSpot}
          onToggleFavKnowledge={handleToggleFavKnowledge}
          onResetProgress={handleResetProgress}
          onNotify={notify}
        />
      )}
    </AppShell>
  );
}
