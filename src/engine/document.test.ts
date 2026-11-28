import { describe, expect, it } from 'vitest';
import { type ArchDocument, contentSignature, parseDocument } from './document';

const valid: ArchDocument = {
  version: 1,
  nodes: [
    {
      id: 'v',
      kind: 'vpc',
      name: 'VPC',
      config: { cidr: '10.0.0.0/16' },
      position: { x: 0, y: 0 },
    },
    {
      id: 'a',
      kind: 'alb',
      name: 'ALB',
      config: { subnetIds: [], scheme: 'internal' },
      parentId: 'v',
      position: { x: 10, y: 10 },
    },
    { id: 'u', kind: 'client', name: 'User', config: {}, position: { x: -200, y: 0 } },
  ],
  edges: [{ id: 'e', source: 'u', target: 'a', port: 443 }],
  securityGroups: [
    {
      id: 'sg',
      name: 'alb-sg',
      vpcId: 'v',
      inbound: [{ id: 'r', port: 443, source: { type: 'cidr', cidr: '0.0.0.0/0' } }],
    },
  ],
};

describe('parseDocument', () => {
  it('正しい JSON を受け付ける（JSON を往復しても同じ）', () => {
    const result = parseDocument(JSON.parse(JSON.stringify(valid)));
    expect(result).toEqual({ ok: true, value: valid });
  });

  it.each([
    ['バージョン違い', { ...valid, version: 2 }],
    ['未知の種類', { ...valid, nodes: [{ ...valid.nodes[0], kind: 'mainframe' }] }],
    ['存在しない親', { ...valid, nodes: [{ ...valid.nodes[1], parentId: 'zzz' }] }],
    ['ID 重複', { ...valid, nodes: [valid.nodes[0], valid.nodes[0]] }],
    [
      '存在しないノードへの接続',
      { ...valid, edges: [{ id: 'e', source: 'u', target: 'x', port: 1 }] },
    ],
    [
      'サービスを親にしている',
      {
        ...valid,
        nodes: [...valid.nodes, { ...valid.nodes[2], id: 'u2', parentId: 'a' }],
      },
    ],
    [
      '親子関係の循環',
      {
        ...valid,
        nodes: [
          { id: 'x', kind: 'vpc', name: 'X', config: {}, parentId: 'y', position: { x: 0, y: 0 } },
          { id: 'y', kind: 'az', name: 'Y', config: {}, parentId: 'x', position: { x: 0, y: 0 } },
        ],
        edges: [],
        securityGroups: [],
      },
    ],
    [
      'SG ルールの形式不正',
      { ...valid, securityGroups: [{ ...valid.securityGroups[0], inbound: [{ id: 'r' }] }] },
    ],
  ])('%s は拒否する', (_, input) => {
    expect(parseDocument(input).ok).toBe(false);
  });
});

describe('contentSignature', () => {
  it('位置・大きさ・接続点が違うだけなら同じ', () => {
    const moved: ArchDocument = {
      ...valid,
      nodes: valid.nodes.map((n) => ({ ...n, position: { x: n.position.x + 50, y: 3 }, width: 9 })),
      edges: valid.edges.map((e) => ({ ...e, sourceHandle: 'r', targetHandle: 'l' })),
    };
    expect(contentSignature(moved)).toBe(contentSignature(valid));
  });

  it('名前・設定・親・接続のポートが違えば変わる', () => {
    const base = contentSignature(valid);
    const [vpc, alb, user] = valid.nodes;
    if (!vpc || !alb || !user) throw new Error('fixture');
    const variants: ArchDocument[] = [
      { ...valid, nodes: [vpc, { ...alb, name: 'ALB2' }, user] },
      {
        ...valid,
        nodes: [vpc, { ...alb, config: { ...alb.config, scheme: 'internet-facing' } }, user],
      },
      { ...valid, nodes: [vpc, { ...alb, parentId: undefined }, user] },
      { ...valid, edges: valid.edges.map((e) => ({ ...e, port: 80 })) },
    ];
    for (const v of variants) expect(contentSignature(v)).not.toBe(base);
  });
});
