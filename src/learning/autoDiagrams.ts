import { SG_CHAIN } from '../content/diagrams';
import { configFields, SERVICES, type ServiceKind } from '../engine/catalog';
import { topicTitle } from './topics';
import type { Diagram, DiagramGroup, DiagramNode, GuideTopic } from './types';

/** 図に出す短い名前（長い正式名は改行できないので短くする） */
function short(topic: GuideTopic): string {
  if (topic === 'sg' || topic === 'vpc' || topic === 'az' || topic === 'subnet') {
    return topicTitle(topic);
  }
  return SERVICES[topic].short === 'User' ? 'ユーザー' : SERVICES[topic].short;
}

/** サブネットに置くサービスを、ふつうはどちらのサブネットに置くか */
const SUBNET_TYPICAL: Partial<Record<ServiceKind, ('public' | 'private')[]>> = {
  natgw: ['public'],
  ec2: ['public', 'private'],
};

/** VPC > AZ > サブネットの入れ子（枠の解説用）。強調する枠を accent にする */
function framesDiagram(topic: 'vpc' | 'az' | 'subnet'): Diagram {
  const groups: DiagramGroup[] = [
    { label: 'VPC 10.0.0.0/16', kind: 'vpc', cols: [0, 1], rows: [0, 1], accent: topic === 'vpc' },
    { label: 'AZ a', kind: 'az', cols: [0, 0], rows: [0, 1], accent: topic === 'az' },
    { label: 'AZ c', kind: 'az', cols: [1, 1], rows: [0, 1], accent: topic === 'az' },
    { label: 'Public', kind: 'public', cols: [0, 0], rows: [0, 0], accent: topic === 'subnet' },
    { label: 'Public', kind: 'public', cols: [1, 1], rows: [0, 0], accent: topic === 'subnet' },
    { label: 'Private', kind: 'private', cols: [0, 0], rows: [1, 1], accent: topic === 'subnet' },
    { label: 'Private', kind: 'private', cols: [1, 1], rows: [1, 1], accent: topic === 'subnet' },
  ];
  // 3 重の枠の見出しと重ならないよう、部品を少し下げて名前は出さない
  const nodes: DiagramNode[] = [
    { id: 'w1', topic: 'ec2', label: '', col: 0, row: 0.12, tone: 'muted' },
    { id: 'w2', topic: 'ec2', label: '', col: 1, row: 0.12, tone: 'muted' },
    { id: 'd1', topic: 'rds', label: '', col: 0, row: 1.12, tone: 'muted' },
    { id: 'd2', topic: 'rds', label: '', col: 1, row: 1.12, tone: 'muted' },
  ];
  const caption = {
    vpc: 'VPC は自分専用のネットワークの範囲。中を AZ とサブネットに分けて使う',
    az: '1 つの VPC は複数の AZ にまたがれる。同じ役割のものを 2 つの AZ に分けて置く',
    subnet: 'サブネットは 1 つの AZ の中に作る。外から入れる Public と、入れない Private に分ける',
  }[topic];
  return { nodes, groups, caption };
}

/** キャンバスのどこに置くかを図にする */
export function placementDiagram(topic: GuideTopic): Diagram | null {
  if (topic === 'vpc' || topic === 'az' || topic === 'subnet') return framesDiagram(topic);
  if (topic === 'sg') return null;
  const def = SERVICES[topic];
  const me = (col: number, row: number, id = 'me'): DiagramNode => ({
    id,
    topic,
    label: short(topic),
    col,
    row,
    tone: 'accent',
  });

  if (def.placement === 'global') {
    return {
      nodes: [
        me(0, 0),
        { id: 'pub', label: '…', col: 1, row: 0, tone: 'muted' },
        { id: 'pri', label: '…', col: 2, row: 0, tone: 'muted' },
      ],
      groups: [
        { label: 'VPC', kind: 'vpc', cols: [1, 2], rows: [0, 0] },
        { label: 'Public', kind: 'public', cols: [1, 1], rows: [0, 0] },
        { label: 'Private', kind: 'private', cols: [2, 2], rows: [0, 0] },
      ],
      caption: 'VPC の外に置く。AWS が管理する場所で動き、サブネットを選ぶ必要はない',
    };
  }

  if (def.placement === 'vpc') {
    const field = configFields(topic).find((f) => f.type === 'subnets');
    if (field?.type !== 'subnets') {
      // IGW のようにサブネットを選ばないもの: VPC の縁に付ける
      return {
        nodes: [
          me(0.5, 0),
          { id: 'a', label: 'Public\nサブネット', col: 0, row: 1, tone: 'public' },
          { id: 'b', label: 'Private\nサブネット', col: 1, row: 1, tone: 'private' },
        ],
        groups: [{ label: 'VPC', kind: 'vpc', cols: [0, 1], rows: [0, 1] }],
        caption: 'VPC に 1 つ付ける。サブネットのルートでここを指定して使う',
      };
    }
    const kind = field.subnetType === 'private' ? 'private' : 'public';
    const label = kind === 'private' ? 'Private' : 'Public';
    return {
      nodes: [
        me(0.5, 0),
        { id: 'a', label: `${label} サブネット\n（AZ a）`, col: 0, row: 1, tone: kind },
        { id: 'b', label: `${label} サブネット\n（AZ c）`, col: 1, row: 1, tone: kind },
      ],
      edges: [
        { from: 'me', to: 'a', label: '配置', tone: 'muted' },
        { from: 'me', to: 'b', label: '配置', tone: 'muted' },
      ],
      groups: [{ label: 'VPC', kind: 'vpc', cols: [0, 1], rows: [0, 1] }],
      caption: `VPC の中（サブネットの外）に置き、使う ${label} サブネットを設定で選ぶ。2 つの AZ を選ぶと片方が止まっても動き続ける`,
    };
  }

  const where = SUBNET_TYPICAL[topic] ?? ['private'];
  const nodes: DiagramNode[] = [];
  if (where.includes('public')) nodes.push(me(0, 0, 'pub'));
  if (where.includes('private')) nodes.push(me(1, 0, 'pri'));
  if (!where.includes('public')) nodes.push({ id: 'x', label: '…', col: 0, row: 0, tone: 'muted' });
  if (!where.includes('private'))
    nodes.push({ id: 'y', label: '…', col: 1, row: 0, tone: 'muted' });
  return {
    nodes,
    groups: [
      { label: 'VPC', kind: 'vpc', cols: [0, 1], rows: [0, 0] },
      { label: 'Public サブネット', kind: 'public', cols: [0, 0], rows: [0, 0] },
      { label: 'Private サブネット', kind: 'private', cols: [1, 1], rows: [0, 0] },
    ],
    caption:
      where.length === 2
        ? 'サブネットの中に置く。外から直接受けるなら Public、ALB の後ろに隠すなら Private'
        : `サブネットの中に置く。ふつうは ${where[0] === 'public' ? 'Public' : 'Private'} サブネット`,
  };
}

/** 図鑑の SG のページに出す図 */
export function sgDiagram(): Diagram {
  return SG_CHAIN;
}
