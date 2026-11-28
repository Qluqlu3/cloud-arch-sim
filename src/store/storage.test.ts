import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { create } from 'zustand';
import { loadPersisted, persistFields } from './storage';

/** テストは node 環境で動くので、最小限の localStorage を用意する */
function installStorage() {
  const data = new Map<string, string>();
  const storage = {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
  };
  (globalThis as { window?: unknown }).window = { localStorage: storage };
  return data;
}

describe('loadPersisted / persistFields', () => {
  let data: Map<string, string>;
  beforeEach(() => {
    data = installStorage();
  });
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
  });

  it('保存した項目だけを戻し、無い・null の項目は初期値のまま', () => {
    data.set('k', JSON.stringify({ a: { x: 1 }, b: null, extra: 1 }));
    expect(loadPersisted('k', { a: {}, b: [] as number[] })).toEqual({ a: { x: 1 }, b: [] });
  });

  it('壊れた JSON や localStorage が無い環境では初期値', () => {
    data.set('k', '{');
    expect(loadPersisted('k', { a: 1 })).toEqual({ a: 1 });
    delete (globalThis as { window?: unknown }).window;
    expect(loadPersisted('k', { a: 1 })).toEqual({ a: 1 });
  });

  it('指定した項目が変わったときだけ、その項目を保存する', () => {
    const store = create<{ a: number; b: number; other: number }>()(() => ({
      a: 1,
      b: 2,
      other: 0,
    }));
    persistFields(store, 'k', ['a', 'b']);
    store.setState({ other: 5 });
    expect(data.has('k')).toBe(false);
    store.setState({ a: 3 });
    expect(JSON.parse(data.get('k') ?? '')).toEqual({ a: 3, b: 2 });
  });
});
