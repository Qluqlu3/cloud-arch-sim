import type { StoreApi } from 'zustand';

// 依存を持たない（ホーム画面が最初に読む進捗ストアから使うため、判定エンジンなどを引き込まない）

const PREFIX = 'aws-arch-sim:';

/** localStorage のキー（アプリ共通の接頭辞を付ける） */
export const storageKey = (name: string) => `${PREFIX}${name}`;

/** 保存してある JSON を読む。無い・読めない・localStorage が使えないときは null */
export function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function writeJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * ストアの fields を key に保存しておき、次に開いたときに戻す。
 * 戻せるのは保存してあった項目だけで、無い項目は initial のまま。保存できない環境ではその場限りになる。
 */
export function loadPersisted<T extends object>(key: string, initial: T): T {
  const saved = readJson(key);
  if (typeof saved !== 'object' || saved === null) return initial;
  const result = { ...initial };
  for (const field of Object.keys(initial) as (keyof T)[]) {
    const value = (saved as Partial<T>)[field];
    if (value != null) result[field] = value as T[keyof T];
  }
  return result;
}

/** fields のどれかが変わるたびに、その値を key に保存する */
export function persistFields<S, K extends keyof S>(
  store: StoreApi<S>,
  key: string,
  fields: readonly K[],
) {
  store.subscribe((state, prev) => {
    if (fields.every((f) => state[f] === prev[f])) return;
    const value: Partial<Pick<S, K>> = {};
    for (const f of fields) value[f] = state[f];
    writeJson(key, value);
  });
}
