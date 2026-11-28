import { describe, expect, it } from 'vitest';
import { placementDiagram, sgDiagram } from '../learning/autoDiagrams';
import { ALL_LESSONS, changedNodeIds, finalDoc, initialDoc } from '../learning/lessons';
import { ALL_TOPICS } from '../learning/topics';
import type { Diagram } from '../learning/types';
import { COMPARISONS } from './comparisons';
import { COMPARISON_DIAGRAMS, TERM_DIAGRAMS } from './diagrams';
import { GLOSSARY } from './glossary';

/** 部品 ID の重複・線の端の参照切れ・トピックの存在を調べ、問題を文で返す */
function problems(d: Diagram): string[] {
  const out: string[] = [];
  if (!d.nodes.length && !d.groups?.length) out.push('部品も枠もない');
  const ids = d.nodes.map((n) => n.id);
  if (new Set(ids).size !== ids.length) out.push(`部品 ID が重複: ${ids.join(',')}`);
  for (const n of d.nodes) {
    if (n.topic && !ALL_TOPICS.includes(n.topic)) out.push(`未知のトピック: ${n.topic}`);
    if (n.col < 0 || n.row < 0) out.push(`負の位置: ${n.id}`);
  }
  for (const e of d.edges ?? []) {
    if (!ids.includes(e.from)) out.push(`線の始点がない: ${e.from}`);
    if (!ids.includes(e.to)) out.push(`線の終点がない: ${e.to}`);
  }
  for (const g of d.groups ?? []) {
    if (g.cols[0] > g.cols[1] || g.rows[0] > g.rows[1]) out.push(`枠の範囲が逆: ${g.label}`);
  }
  return out;
}

describe('比べて覚えるの図', () => {
  it('対応する比較がある', () => {
    const ids = COMPARISONS.map((c) => c.id);
    for (const id of Object.keys(COMPARISON_DIAGRAMS)) expect(ids).toContain(id);
  });

  it.each(COMPARISONS)('$id: 列の数だけ図があり、壊れていない', (c) => {
    const diagrams = COMPARISON_DIAGRAMS[c.id];
    expect(diagrams?.length).toBe(c.columns.length);
    for (const d of diagrams ?? []) expect(problems(d)).toEqual([]);
  });
});

describe('用語集の図', () => {
  it.each(Object.entries(TERM_DIAGRAMS))('%s: 用語があり、図が壊れていない', (id, d) => {
    expect(GLOSSARY.map((t) => t.id)).toContain(id);
    expect(problems(d)).toEqual([]);
  });
});

describe('図鑑の自動の図', () => {
  it.each(ALL_TOPICS)('%s: 置き場所の図が壊れていない', (topic) => {
    const d = placementDiagram(topic);
    if (d) expect(problems(d)).toEqual([]);
  });

  it('SG の図が壊れていない', () => {
    expect(problems(sgDiagram())).toEqual([]);
  });
});

describe('完成図で光らせるノード', () => {
  it.each(ALL_LESSONS.map((l) => [l.id, l] as const))(
    '%s: レッスンで追加・変更するノードがある',
    (_id, lesson) => {
      const done = finalDoc(lesson);
      const changed = changedNodeIds(initialDoc(lesson), done);
      expect(changed.size).toBeGreaterThan(0);
      for (const id of changed) expect(done.nodes.map((n) => n.id)).toContain(id);
    },
  );
});
