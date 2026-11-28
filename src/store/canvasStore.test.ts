import { NodeChangeset } from '@xyflow/react';
import { describe, expect, it } from 'vitest';
import type { ArchDocument } from '../engine/document';
import { vpcTemplate } from '../engine/templates';
import { fromDocument, sameContent, toDocument, useCanvasStore } from './canvasStore';

let seq = 0;
const makeId = (p: string) => `${p}-${++seq}`;

const doc = (): ArchDocument => ({
  version: 1,
  nodes: vpcTemplate({ x: 0, y: 0 }, makeId),
  edges: [],
  securityGroups: [],
});

describe('canvasStore', () => {
  it('ドキュメントとの相互変換で内容が変わらない', () => {
    const d = doc();
    const byId = (a: { id: string }, b: { id: string }) => a.id.localeCompare(b.id);
    const round = toDocument(fromDocument(d));
    // 親が先に来るよう並べ替えられるので、順序以外を比べる
    expect([...round.nodes].sort(byId)).toEqual([...d.nodes].sort(byId));
    expect({ ...round, nodes: [] }).toEqual({ ...d, nodes: [] });
  });

  it('配置・接続・undo/redo', () => {
    const s = useCanvasStore.getState();
    s.replaceDocument(doc());
    const before = useCanvasStore.getState().nodes.length;

    // VPC 外にユーザー、Public サブネット内に EC2
    const user = s.addNode('client', { x: -300, y: 100 });
    const ec2 = s.addNode('ec2', { x: 200, y: 340 });
    expect(user).not.toBeNull();
    expect(ec2).not.toBeNull();
    const ec2Node = useCanvasStore.getState().nodes.find((n) => n.id === ec2);
    expect(useCanvasStore.getState().nodes.find((n) => n.id === ec2Node?.parentId)?.data.kind).toBe(
      'subnet',
    );

    // サブネット外への EC2 は拒否
    expect(s.addNode('ec2', { x: 2000, y: 2000 })).toBeNull();
    expect(useCanvasStore.getState().notice?.tone).toBe('error');

    s.connect({
      source: user as string,
      target: ec2 as string,
      sourceHandle: 'r',
      targetHandle: 'l',
    });
    expect(useCanvasStore.getState().edges).toHaveLength(1);
    expect(useCanvasStore.getState().edges[0]?.data?.port).toBe(80);

    s.undo();
    expect(useCanvasStore.getState().edges).toHaveLength(0);
    s.redo();
    expect(useCanvasStore.getState().edges).toHaveLength(1);

    // VPC を消すと中身・接続・SG もまとめて消える
    const vpcId = useCanvasStore.getState().nodes.find((n) => n.data.kind === 'vpc')?.id as string;
    s.addSecurityGroup(vpcId);
    s.removeElements([vpcId], []);
    const after = useCanvasStore.getState();
    expect(after.nodes.map((n) => n.data.kind)).toEqual(['client']);
    expect(after.edges).toHaveLength(0);
    expect(after.securityGroups).toHaveLength(0);
    expect(before).toBe(8);
  });
});

describe('sameContent', () => {
  it('選択・移動・リサイズだけなら中身は同じとみなす', () => {
    const s = useCanvasStore.getState();
    s.replaceDocument(doc());
    const before = useCanvasStore.getState();
    const [first] = before.nodes;
    if (!first) throw new Error('fixture');
    s.onNodesChange(
      new NodeChangeset([
        { id: first.id, type: 'select', selected: true },
        { id: first.id, type: 'position', position: { x: 99, y: 99 }, dragging: true },
        {
          id: first.id,
          type: 'dimensions',
          dimensions: { width: 999, height: 999 },
          setAttributes: true,
        },
      ]),
    );
    const after = useCanvasStore.getState();
    expect(after.nodes).not.toBe(before.nodes);
    expect(sameContent(before, after)).toBe(true);
  });

  it('名前・設定・親・接続が変われば違うとみなす', () => {
    const s = useCanvasStore.getState();
    s.replaceDocument(doc());
    const base = useCanvasStore.getState();
    const subnet = base.nodes.find((n) => n.data.kind === 'subnet');
    if (!subnet) throw new Error('fixture');

    s.updateNode(subnet.id, { name: 'renamed' });
    expect(sameContent(base, useCanvasStore.getState())).toBe(false);

    s.replaceDocument(doc());
    const before = useCanvasStore.getState();
    const user = s.addNode('client', { x: -300, y: 100 });
    expect(sameContent(before, useCanvasStore.getState())).toBe(false);

    const mid = useCanvasStore.getState();
    const target = mid.nodes.find((n) => n.data.kind === 'subnet');
    if (!user || !target) throw new Error('fixture');
    s.addNode('alb', { x: 400, y: 100 });
    const withAlb = useCanvasStore.getState();
    const alb = withAlb.nodes.find((n) => n.data.kind === 'alb');
    if (!alb) throw new Error('fixture');
    s.connect({ source: user, target: alb.id, sourceHandle: null, targetHandle: null });
    expect(sameContent(withAlb, useCanvasStore.getState())).toBe(false);
  });
});
