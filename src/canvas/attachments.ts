import type { Edge } from '@xyflow/react';
import { isContainerKind, SERVICES } from '../engine/catalog';
import type { AppEdge, AppNode } from '../store/canvasStore';

export const ATTACH_PREFIX = 'attach:';

/** vpc 配置のサービス → 配置サブネットの点線を、設定から導出して接続の後ろに足す */
export function withAttachmentEdges(nodes: AppNode[], edges: AppEdge[]): AppEdge[] {
  const ids = new Set(nodes.map((n) => n.id));
  const attachments: Edge[] = [];
  for (const n of nodes) {
    const kind = n.data.kind;
    if (isContainerKind(kind) || SERVICES[kind].placement !== 'vpc') continue;
    const subnetIds = n.data.config.subnetIds;
    if (!Array.isArray(subnetIds)) continue;
    for (const subnetId of subnetIds) {
      if (!ids.has(subnetId)) continue;
      attachments.push({
        id: `${ATTACH_PREFIX}${n.id}:${subnetId}`,
        source: n.id,
        sourceHandle: 'b',
        target: subnetId,
        targetHandle: 'attach',
        type: 'attachment',
        selectable: false,
        focusable: false,
        deletable: false,
        markerEnd: undefined,
      });
    }
  }
  return [...edges, ...attachments] as AppEdge[];
}
