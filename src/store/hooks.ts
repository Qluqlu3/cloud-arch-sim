import { useRef } from 'react';
import { useShallow } from 'zustand/react/shallow';
import { isContainerKind, type NodeKind } from '../engine/catalog';
import { type AppNode, sameNodeContent, useCanvasStore } from './canvasStore';

/**
 * ノード一覧。位置・大きさ・選択だけが変わったときは前と同じ配列を返す（ドラッグ中に描き直さない）。
 * 設定パネルなど、ノードの中身（種類・名前・設定・親）だけを見る表示に使う。
 * 返るノードの position / selected は古いことがあるので読まないこと。
 */
export function useNodeContent(): AppNode[] {
  const prev = useRef<AppNode[] | null>(null);
  return useCanvasStore((s) => {
    if (prev.current && sameNodeContent(prev.current, s.nodes)) return prev.current;
    prev.current = s.nodes;
    return s.nodes;
  });
}

/** 選択中のノードと接続の ID */
export function useSelectedIds(): { nodeIds: string[]; edgeIds: string[] } {
  const nodeIds = useCanvasStore(
    useShallow((s) => s.nodes.filter((n) => n.selected).map((n) => n.id)),
  );
  const edgeIds = useCanvasStore(
    useShallow((s) => s.edges.filter((e) => e.selected).map((e) => e.id)),
  );
  return { nodeIds, edgeIds };
}

export type SelectedService = { id: string; name: string; kind: NodeKind };

/** 選択中のサービス（最初に選ばれたノードが VPC などの枠なら null） */
export function useSelectedService(): SelectedService | null {
  return useCanvasStore(
    useShallow((s) => {
      const n = s.nodes.find((x) => x.selected);
      return n && !isContainerKind(n.data.kind)
        ? { id: n.id, name: n.data.name, kind: n.data.kind }
        : null;
    }),
  );
}
