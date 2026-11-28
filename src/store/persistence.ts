import { type ArchDocument, parseDocument } from '../engine/document';
import { readJson, storageKey, writeJson } from './storage';

export const SANDBOX_KEY = storageKey('sandbox');

/** localStorage が使えない環境（プライベートモード等）でも落ちないようにする */
export function loadStored(key: string): ArchDocument | null {
  const json = readJson(key);
  if (json === null) return null;
  const result = parseDocument(json);
  return result.ok ? result.value : null;
}

export function saveStored(key: string, doc: ArchDocument): boolean {
  return writeJson(key, doc);
}

export function downloadJson(doc: ArchDocument, filename: string) {
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export async function readJsonFile(file: File): Promise<ArchDocument> {
  let json: unknown;
  try {
    json = JSON.parse(await file.text());
  } catch {
    throw new Error('JSON として読み込めませんでした');
  }
  const result = parseDocument(json);
  if (!result.ok) throw new Error(result.error);
  return result.value;
}
