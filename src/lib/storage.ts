import type { AreaId, NetworkMode, VisitorRole } from '../data/dragonPalaceData';

export interface HistoryEntry {
  spotId: string;
  visitedAt: number;
  via: string;
}

export interface PendingSyncItem {
  id?: number;
  type: 'task_done' | 'spot_visit';
  label: string;
  createdAt: number;
}

export interface OfflinePackMeta {
  downloaded: boolean;
  version: string;
  sizeKB: number;
  updatedAt: number | null;
  itemCount: number;
}

export interface VisitorState {
  visitorId: string;
  role: VisitorRole;
  networkMode: NetworkMode;
  visitedSpots: string[];
  completedTaskIds: string[];
  unlockedSeals: AreaId[];
  favoriteSpots: string[];
  favoriteKnowledge: string[];
  history: HistoryEntry[];
  offlinePack: OfflinePackMeta;
  pendingSync: PendingSyncItem[];
}

const DB_NAME = 'djlg_web';
const DB_VER = 1;
const STORAGE_KEY = 'djlg_web_state_v2';

export function generateVisitorId(): string {
  const num = Math.floor(100000 + Math.random() * 900000);
  return `DLG-${num}`;
}

export function createInitialState(): VisitorState {
  return {
    visitorId: generateVisitorId(),
    role: 'parent',
    networkMode: 'online',
    visitedSpots: [],
    completedTaskIds: [],
    unlockedSeals: [],
    favoriteSpots: [],
    favoriteKnowledge: [],
    history: [],
    offlinePack: {
      downloaded: false,
      version: 'v2.0.0',
      sizeKB: 428,
      updatedAt: null,
      itemCount: 34, // 6 areas + 12 spots + 10 knowledge + 6 tasks
    },
    pendingSync: [],
  };
}

let dbPromise: Promise<IDBDatabase | null> | null = null;

function openIDB(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !window.indexedDB) {
    return Promise.resolve(null);
  }
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VER);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains('kv')) {
          db.createObjectStore('kv');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return dbPromise;
}

export async function loadVisitorState(): Promise<VisitorState> {
  const fallback = createInitialState();
  try {
    const db = await openIDB();
    if (db) {
      const idbVal = await new Promise<VisitorState | null>((resolve) => {
        const tx = db.transaction('kv', 'readonly').objectStore('kv').get('state');
        tx.onsuccess = () => resolve((tx.result as VisitorState) || null);
        tx.onerror = () => resolve(null);
      });
      if (idbVal && idbVal.visitorId) {
        return { ...fallback, ...idbVal, offlinePack: { ...fallback.offlinePack, ...idbVal.offlinePack } };
      }
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<VisitorState>;
      if (parsed && parsed.visitorId) {
        return {
          ...fallback,
          ...parsed,
          offlinePack: { ...fallback.offlinePack, ...(parsed.offlinePack || {}) },
        };
      }
    }
  } catch {
    // Ignore storage read error
  }
  return fallback;
}

export async function saveVisitorState(state: VisitorState): Promise<void> {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota issues
  }
  try {
    const db = await openIDB();
    if (db) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction('kv', 'readwrite').objectStore('kv').put(state, 'state');
        tx.onsuccess = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch {
    // Ignore IDB write error
  }
}

export async function saveOfflineBundle(payload: unknown): Promise<boolean> {
  try {
    window.localStorage.setItem(`${STORAGE_KEY}_bundle`, JSON.stringify(payload));
  } catch {
    // Ignore
  }
  try {
    const db = await openIDB();
    if (db) {
      return await new Promise<boolean>((resolve) => {
        const tx = db.transaction('kv', 'readwrite').objectStore('kv').put(payload, 'offline_bundle');
        tx.onsuccess = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    }
  } catch {
    return false;
  }
  return true;
}

export async function clearOfflineBundle(): Promise<void> {
  try {
    window.localStorage.removeItem(`${STORAGE_KEY}_bundle`);
  } catch {
    // Ignore
  }
  try {
    const db = await openIDB();
    if (db) {
      await new Promise<void>((resolve) => {
        const tx = db.transaction('kv', 'readwrite').objectStore('kv').delete('offline_bundle');
        tx.onsuccess = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch {
    // Ignore
  }
}
