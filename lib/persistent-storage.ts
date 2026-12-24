import { JournalState } from './journal-types';
import { normalizeJournalState } from './storage';

const IDB_NAME = 'personal_journal_db';
const IDB_VERSION = 1;
const IDB_STORE = 'snapshots';
const IDB_KEY = 'active_state';

export interface IndexedDbSnapshot {
  state: JournalState;
  savedAt: string;
}

export interface StorageHealth {
  isStandalone: boolean;
  isPersisted: boolean | null;
  canRequestPersist: boolean;
  hasIndexedDB: boolean;
  usageBytes: number | null;
  quotaBytes: number | null;
  lastMirrorAt: string | null;
}

export function detectStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true
  );
}

function openJournalDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || typeof window.indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const request = window.indexedDB.open(IDB_NAME, IDB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
      request.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function mirrorStateToIndexedDB(state: JournalState): Promise<string | null> {
  const db = await openJournalDb();
  if (!db) return null;
  const savedAt = new Date().toISOString();
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put({ state, savedAt }, IDB_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve(savedAt);
      };
      tx.onerror = () => {
        db.close();
        resolve(null);
      };
      tx.onabort = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function readStateFromIndexedDB(): Promise<IndexedDbSnapshot | null> {
  const db = await openJournalDb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        db.close();
        const raw = req.result as { state?: Partial<JournalState>; savedAt?: string } | undefined;
        if (!raw || !raw.state) {
          resolve(null);
          return;
        }
        resolve({
          state: normalizeJournalState(raw.state),
          savedAt: typeof raw.savedAt === 'string' ? raw.savedAt : new Date().toISOString(),
        });
      };
      req.onerror = () => {
        db.close();
        resolve(null);
      };
    } catch {
      db.close();
      resolve(null);
    }
  });
}

export async function clearIndexedDB(): Promise<void> {
  const db = await openJournalDb();
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof navigator === 'undefined' || !navigator.storage?.persist) {
    return false;
  }
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

export async function getStorageHealth(lastMirrorAt?: string | null): Promise<StorageHealth> {
  const isStandalone = detectStandaloneMode();
  const hasIndexedDB = typeof window !== 'undefined' && typeof window.indexedDB !== 'undefined';
  const canRequestPersist =
    typeof navigator !== 'undefined' && typeof navigator.storage?.persist === 'function';

  let isPersisted: boolean | null = null;
  let usageBytes: number | null = null;
  let quotaBytes: number | null = null;

  if (typeof navigator !== 'undefined' && navigator.storage) {
    if (typeof navigator.storage.persisted === 'function') {
      try {
        isPersisted = await navigator.storage.persisted();
      } catch {
        isPersisted = null;
      }
    }
    if (typeof navigator.storage.estimate === 'function') {
      try {
        const estimate = await navigator.storage.estimate();
        usageBytes = typeof estimate.usage === 'number' ? estimate.usage : null;
        quotaBytes = typeof estimate.quota === 'number' ? estimate.quota : null;
      } catch {
        usageBytes = null;
        quotaBytes = null;
      }
    }
  }

  let resolvedMirrorAt = lastMirrorAt ?? null;
  if (!resolvedMirrorAt && hasIndexedDB) {
    const snap = await readStateFromIndexedDB();
    resolvedMirrorAt = snap?.savedAt ?? null;
  }

  return {
    isStandalone,
    isPersisted,
    canRequestPersist,
    hasIndexedDB,
    usageBytes,
    quotaBytes,
    lastMirrorAt: resolvedMirrorAt,
  };
}
