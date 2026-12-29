import { useId } from 'react';
import { iconUrl, isServiceKind, SERVICE_ICON_STYLE } from '../engine/catalog';
import styles from './Diagram.module.css';
import type { Diagram as DiagramData, DiagramEdge, DiagramGroup, DiagramNode } from './types';

/** マス目の大きさ（viewBox の単位） */
const CELL_W = 124;
const CELL_H = 120;
/** マスの上端からアイコンの中心まで（上に枠の見出しが入る余白を残す） */
const ICON_Y = 54;
const ICON = 40;
/** 札の 1 行の高さ */
const CHIP_LINE = 16;

const GROUP_IMAGE: Partial<Record<string, string>> = {
  vpc: 'group-vpc',
  subnet: 'group-public-subnet',
  sg: 'topic-sg',
};

/** 文字幅の見積もり（半角 0.6 文字ぶん、全角 1 文字ぶん） */
function textWidth(text: string, size: number): number {
  let w = 0;
  for (const ch of text) w += ch.charCodeAt(0) < 0x80 ? 0.6 : 1;
  return w * size;
}

const lines = (text: string) => text.split('\n');

function center(n: DiagramNode) {
  return { x: n.col * CELL_W + CELL_W / 2, y: n.row * CELL_H + ICON_Y };
}

/** 線の端を止める、部品の周りの箱（半分の幅・高さ） */
function halfBox(n: DiagramNode) {
  if (n.topic) return { hw: ICON / 2 + 7, hh: ICON / 2 + 7 };
  const ls = lines(n.label);
  const w = Math.min(Math.max(...ls.map((l) => textWidth(l, 12))) + 18, CELL_W - 6);
  return { hw: w / 2 + 4, hh: (ls.length * CHIP_LINE + 10) / 2 + 4 };
}

/** 中心から方向 (dx, dy) に進んで箱の辺に当たるまでの倍率 */
function clip(dx: number, dy: number, box: { hw: number; hh: number }) {
  const tx = dx === 0 ? Number.POSITIVE_INFINITY : box.hw / Math.abs(dx);
  const ty = dy === 0 ? Number.POSITIVE_INFINITY : box.hh / Math.abs(dy);
  return Math.min(tx, ty);
}

/** 他の枠に何重に囲まれているか（内側の枠ほど内へ寄せる） */
function depthOf(g: DiagramGroup, all: DiagramGroup[]): number {
  const i = all.indexOf(g);
  return all.filter(
    (o, j) =>
      o !== g &&
      o.cols[0] <= g.cols[0] &&
      o.cols[1] >= g.cols[1] &&
      o.rows[0] <= g.rows[0] &&
      o.rows[1] >= g.rows[1] &&
      // 同じ範囲どうしは先に書いたほうを外側にする
      (j < i ||
        o.cols[0] !== g.cols[0] ||
        o.cols[1] !== g.cols[1] ||
        o.rows[0] !== g.rows[0] ||
        o.rows[1] !== g.rows[1]),
  ).length;
}

function Group({ group, depth }: { group: DiagramGroup; depth: number }) {
  const side = 4 + depth * 7;
  const top = 3 + depth * 13;
  const bottom = 4 + depth * 5;
  const x = group.cols[0] * CELL_W + side;
  const y = group.rows[0] * CELL_H + top;
  const w = (group.cols[1] + 1) * CELL_W - side - x;
  const h = (group.rows[1] + 1) * CELL_H - bottom - y;
  return (
    <g className={`${styles[`group-${group.kind}`]} ${group.accent ? styles.groupAccent : ''}`}>
      <rect x={x} y={y} width={w} height={h} rx={6} className={styles.groupBox} />
      <text x={x + 7} y={y + 12} className={styles.groupLabel}>
        {group.label}
      </text>
    </g>
  );
}

function NodeIcon({ node }: { node: DiagramNode }) {
  const { x, y } = center(node);
  const left = x - ICON / 2;
  const top = y - ICON / 2;
  const topic = node.topic;
  if (!topic) return null;
  if (topic === 'az') {
    return <rect x={left} y={top} width={ICON} height={ICON} rx={6} className={styles.azIcon} />;
  }
  const image = isServiceKind(topic) ? topic : GROUP_IMAGE[topic];
  if (!image) return null;
  const plate = isServiceKind(topic) && SERVICE_ICON_STYLE[topic] === 'resource';
  const size = plate ? ICON * 0.82 : ICON;
  return (
    <>
      {plate && (
        <rect x={left} y={top} width={ICON} height={ICON} rx={6} className={styles.plate} />
      )}
      <image href={iconUrl(image)} x={x - size / 2} y={y - size / 2} width={size} height={size} />
    </>
  );
}

function Node({ node }: { node: DiagramNode }) {
  const { x, y } = center(node);
  const tone = styles[`tone-${node.tone ?? 'normal'}`];
  const ls = lines(node.label);
  if (!node.topic) {
    const { hw, hh } = halfBox(node);
    const w = (hw - 4) * 2;
    const h = (hh - 4) * 2;
    return (
      <g className={tone}>
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={6} className={styles.chip} />
        {ls.map((l, i) => (
          <text
            // oxlint-disable-next-line react/no-array-index-key -- 行の並びは変わらない
            key={i}
            x={x}
            y={y - (ls.length * CHIP_LINE) / 2 + CHIP_LINE * (i + 0.5) + 4}
            className={styles.chipText}
          >
            {l}
          </text>
        ))}
      </g>
    );
  }
  return (
    <g className={tone}>
      <rect
        x={x - ICON / 2 - 5}
        y={y - ICON / 2 - 5}
        width={ICON + 10}
        height={ICON + 10}
        rx={9}
        className={styles.ring}
      />
      <NodeIcon node={node} />
      {ls.map((l, i) => (
        <text
          // oxlint-disable-next-line react/no-array-index-key -- 行の並びは変わらない
          key={i}
          x={x}
          y={y + ICON / 2 + 17 + i * 14}
          className={styles.label}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

function Edge({
  edge,
  byId,
  markerPrefix,
}: {
  edge: DiagramEdge;
  byId: Map<string, DiagramNode>;
  markerPrefix: string;
}) {
  const a = byId.get(edge.from);
  const b = byId.get(edge.to);
  if (!a || !b) return null;
  const ca = center(a);
  const cb = center(b);
  const len = Math.hypot(cb.x - ca.x, cb.y - ca.y) || 1;
  const ux = (cb.x - ca.x) / len;
  const uy = (cb.y - ca.y) / len;
  // 曲げるときは、進行方向の左に制御点を置く
  const bend = (edge.bend ?? 0) * CELL_W;
  const ctrl = { x: (ca.x + cb.x) / 2 + uy * bend, y: (ca.y + cb.y) / 2 - ux * bend };
  const dirA = bend ? { x: ctrl.x - ca.x, y: ctrl.y - ca.y } : { x: ux, y: uy };
  const dirB = bend ? { x: cb.x - ctrl.x, y: cb.y - ctrl.y } : { x: ux, y: uy };
  const ta = clip(dirA.x, dirA.y, halfBox(a));
  const tb = clip(dirB.x, dirB.y, halfBox(b));
  const start = { x: ca.x + dirA.x * ta, y: ca.y + dirA.y * ta };
  const end = { x: cb.x - dirB.x * tb, y: cb.y - dirB.y * tb };
  const d = bend
    ? `M${start.x},${start.y} Q${ctrl.x},${ctrl.y} ${end.x},${end.y}`
    : `M${start.x},${start.y} L${end.x},${end.y}`;
  const mid = bend
    ? {
        x: 0.25 * start.x + 0.5 * ctrl.x + 0.25 * end.x,
        y: 0.25 * start.y + 0.5 * ctrl.y + 0.25 * end.y,
      }
    : { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 };
  const tone = edge.tone ?? 'normal';
  const marker = `url(#${markerPrefix}-${tone})`;
  const bad = tone === 'bad';
  const labelW = edge.label ? textWidth(edge.label, 11) + 10 : 0;
  // ✕ と重ならないよう、届かない線の文字は少し下にずらす
  const labelY = bad ? mid.y + 18 : mid.y;

  return (
    <g className={styles[`edge-${tone}`]}>
      <path
        d={d}
        className={styles.edgeLine}
        markerEnd={marker}
        markerStart={edge.both ? marker : undefined}
      />
      {bad && (
        <g className={styles.cross}>
          <circle cx={mid.x} cy={mid.y} r={8} />
          <path
            d={`M${mid.x - 3.5},${mid.y - 3.5} L${mid.x + 3.5},${mid.y + 3.5} M${mid.x + 3.5},${mid.y - 3.5} L${mid.x - 3.5},${mid.y + 3.5}`}
          />
        </g>
      )}
      {edge.label && (
        <g>
          <rect
            x={mid.x - labelW / 2}
            y={labelY - 9}
            width={labelW}
            height={18}
            rx={4}
            className={styles.edgeLabelBg}
          />
          <text x={mid.x} y={labelY + 4} className={styles.edgeLabel}>
            {edge.label}
          </text>
        </g>
      )}
    </g>
  );
}

const EDGE_TONES = ['normal', 'accent', 'bad', 'muted'] as const;

/** 図鑑・比較・用語集の説明に添える図 */
export function Diagram({ diagram, label }: { diagram: DiagramData; label: string }) {
  const markerPrefix = `dg${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const { nodes, edges = [], groups = [], caption } = diagram;
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const cols = Math.max(...nodes.map((n) => n.col), ...groups.map((g) => g.cols[1])) + 1;
  const rows = Math.max(...nodes.map((n) => n.row), ...groups.map((g) => g.rows[1])) + 1;
  const width = cols * CELL_W;
  const height = rows * CELL_H;
  const sortedGroups = groups
    .map((g) => ({ g, depth: depthOf(g, groups) }))
    .sort((p, q) => p.depth - q.depth);

  return (
    <figure className={styles.figure}>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className={styles.svg}
        style={{ maxWidth: width }}
        role='img'
        aria-label={caption ? `${label}: ${caption}` : label}
      >
        <defs>
          {EDGE_TONES.map((tone) => (
            <marker
              key={tone}
              id={`${markerPrefix}-${tone}`}
              viewBox='0 0 10 10'
              refX='9'
              refY='5'
              markerWidth='7'
              markerHeight='7'
              orient='auto-start-reverse'
              className={styles[`marker-${tone}`]}
            >
              <path d='M0,0 L10,5 L0,10 z' />
            </marker>
          ))}
        </defs>
        {sortedGroups.map(({ g, depth }) => (
          <Group key={`${g.label}:${g.cols}:${g.rows}`} group={g} depth={depth} />
        ))}
        {edges.map((e) => (
          <Edge
            key={`${e.from}>${e.to}:${e.label ?? ''}`}
            edge={e}
            byId={byId}
            markerPrefix={markerPrefix}
          />
        ))}
        {nodes.map((n) => (
          <Node key={n.id} node={n} />
        ))}
      </svg>
      {caption && <figcaption className={styles.caption}>{caption}</figcaption>}
    </figure>
  );
}
