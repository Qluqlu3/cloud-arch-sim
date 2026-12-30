import { Background, ConnectionMode, ReactFlow, ReactFlowProvider } from '@xyflow/react';
import { useMemo } from 'react';
import { withAttachmentEdges } from '../canvas/attachments';
import { edgeTypes, nodeTypes, TOP_LEVEL_SERVICE_Z } from '../canvas/Canvas';
import type { ArchDocument } from '../engine/document';
import { type AppEdge, type AppNode, fromDocument } from '../store/canvasStore';
import styles from './ArchPreview.module.css';

type Props = {
  doc: ArchDocument;
  /** 光らせるノード（このレッスン・ステップで新しく加わるものなど） */
  highlightIds?: ReadonlySet<string>;
  /** 図の高さ（px） */
  height?: number;
  /** 図の読み上げ用の説明 */
  label: string;
};

/** 構成を、キャンバスと同じ見た目で読み取り専用に描く（完成図・ゴールの図） */
export function ArchPreview({ doc, highlightIds, height = 260, label }: Props) {
  const { nodes, edges } = useMemo(() => {
    const snap = fromDocument(doc);
    const nodes = snap.nodes.map((n): AppNode => ({
      ...n,
      className: highlightIds?.has(n.id) ? 'is-highlight' : undefined,
      zIndex: n.type === 'service' && !n.parentId ? TOP_LEVEL_SERVICE_Z : undefined,
    }));
    return { nodes, edges: withAttachmentEdges(nodes, snap.edges) };
  }, [doc, highlightIds]);

  if (nodes.length === 0) {
    return (
      <div className={styles.empty} style={{ height }}>
        まだ何も置かれていません
      </div>
    );
  }

  return (
    // 学習画面のキャンバスとは別の React Flow として動かす
    <ReactFlowProvider>
      <div className={styles.preview} style={{ height }} role='img' aria-label={label}>
        <ReactFlow<AppNode, AppEdge>
          nodes={nodes}
          edges={edges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          // サービスの接続点は全辺 source なので、Loose でないと接続の線が描かれない
          connectionMode={ConnectionMode.Loose}
          nodesDraggable={false}
          nodesConnectable={false}
          nodesFocusable={false}
          edgesFocusable={false}
          elementsSelectable={false}
          zoomOnScroll={false}
          zoomOnDoubleClick={false}
          preventScrolling={false}
          fitView
          fitViewOptions={{ padding: 0.08 }}
          minZoom={0.05}
        >
          <Background gap={16} />
        </ReactFlow>
      </div>
    </ReactFlowProvider>
  );
}
