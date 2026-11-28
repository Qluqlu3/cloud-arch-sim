import { Field, Input, Tabs } from '@chakra-ui/react';
import { useMemo, useState } from 'react';
import { ServiceIcon } from '../canvas/ServiceIcon';
import {
  CONTAINERS,
  configFields,
  isContainerKind,
  kindLabel,
  SERVICES,
  type ServiceKind,
} from '../engine/catalog';
import { toPlaced, useCanvasStore } from '../store/canvasStore';
import { useNodeContent, useSelectedIds } from '../store/hooks';
import { DangerButton } from '../ui/forms';
import { ConfigFieldInput } from './fields';
import styles from './Inspector.module.css';
import { SecurityGroupPanel } from './SecurityGroupPanel';

// ドラッグ中に設定フォームを描き直さないよう、位置・選択の変化では更新されない useNodeContent を使う

function NodeInspector({ id }: { id: string }) {
  const nodes = useNodeContent();
  const edges = useCanvasStore((s) => s.edges);
  const updateNode = useCanvasStore((s) => s.updateNode);
  const removeElements = useCanvasStore((s) => s.removeElements);
  const scoped = useMemo(() => nodes.map(toPlaced), [nodes]);
  const node = nodes.find((n) => n.id === id);
  const self = scoped.find((n) => n.id === id);
  if (!node || !self) return null;
  const kind = node.data.kind;
  const container = isContainerKind(kind);
  const description = container ? CONTAINERS[kind].description : SERVICES[kind].description;
  const nameOf = (nodeId: string) => nodes.find((n) => n.id === nodeId)?.data.name ?? '?';
  const outgoing = edges.filter((e) => e.source === id);
  const incoming = edges.filter((e) => e.target === id);

  return (
    <div className={styles.section}>
      <div className={styles.title}>
        {!container && <ServiceIcon kind={kind as ServiceKind} size={32} />}
        <div>
          <div className={styles.kind}>{kindLabel(kind)}</div>
          <div className={styles.description}>{description}</div>
        </div>
      </div>

      <Field.Root className={styles.field}>
        <Field.Label className={styles.label}>名前</Field.Label>
        <Input
          size='sm'
          value={node.data.name}
          onChange={(e) => updateNode(node.id, { name: e.target.value })}
        />
      </Field.Root>

      {configFields(kind).map((field) => (
        <div key={field.key} className={styles.field}>
          <span className={styles.label}>{field.label}</span>
          <ConfigFieldInput
            field={field}
            value={node.data.config[field.key]}
            node={self}
            nodes={scoped}
            onChange={(value) => updateNode(node.id, { config: { [field.key]: value } })}
          />
          {field.help && <span className={styles.help}>{field.help}</span>}
        </div>
      ))}

      {!container && (
        <div className={styles.field}>
          <span className={styles.label}>接続</span>
          {outgoing.length + incoming.length === 0 && <p className={styles.empty}>接続なし</p>}
          <ul className={styles.connections}>
            {incoming.map((e) => (
              <li key={e.id}>
                ← {nameOf(e.source)} <span className={styles.port}>:{e.data?.port}</span>
              </li>
            ))}
            {outgoing.map((e) => (
              <li key={e.id}>
                → {nameOf(e.target)} <span className={styles.port}>:{e.data?.port}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <DangerButton onClick={() => removeElements([node.id], [])}>
        {container ? '枠と中身を削除' : '削除'}
      </DangerButton>
    </div>
  );
}

function EdgeInspector({ id }: { id: string }) {
  const edge = useCanvasStore((s) => s.edges.find((e) => e.id === id));
  const nodes = useNodeContent();
  const updateEdgePort = useCanvasStore((s) => s.updateEdgePort);
  const removeElements = useCanvasStore((s) => s.removeElements);
  if (!edge) return null;
  const from = nodes.find((n) => n.id === edge.source);
  const to = nodes.find((n) => n.id === edge.target);
  return (
    <div className={styles.section}>
      <div className={styles.kind}>接続</div>
      <p className={styles.edgeRoute}>
        {from?.data.name} → {to?.data.name}
      </p>
      <p className={styles.help}>矢印の向きはリクエスト（メッセージ）を送る方向です。</p>
      <Field.Root className={styles.field}>
        <Field.Label className={styles.label}>宛先ポート</Field.Label>
        <Input
          size='sm'
          type='number'
          min={1}
          max={65535}
          value={edge.data?.port ?? 443}
          onChange={(e) => {
            const port = Number(e.target.value);
            if (Number.isInteger(port) && port >= 1 && port <= 65535) updateEdgePort(edge.id, port);
          }}
        />
      </Field.Root>
      <DangerButton onClick={() => removeElements([], [edge.id])}>接続を削除</DangerButton>
    </div>
  );
}

function SelectionInspector() {
  const { nodeIds, edgeIds } = useSelectedIds();
  const removeElements = useCanvasStore((s) => s.removeElements);
  const total = nodeIds.length + edgeIds.length;

  if (total === 0) {
    return (
      <div className={styles.section}>
        <p className={styles.empty}>ノードや接続を選択すると、ここに設定が表示されます。</p>
        <ul className={styles.tips}>
          <li>
            パレットからドラッグして配置（EC2・RDS などはサブネットの中、ALB などは VPC の中）
          </li>
          <li>ノードの縁の点からドラッグして、別のノードの上で離すと接続</li>
          <li>VPC / AZ / サブネットは見出し部分を掴んで移動、選択して四隅でリサイズ</li>
          <li>Delete で削除、⌘Z / ⇧⌘Z で元に戻す・やり直す</li>
        </ul>
      </div>
    );
  }
  const [onlyNode] = nodeIds;
  const [onlyEdge] = edgeIds;
  if (total === 1 && onlyNode) return <NodeInspector key={onlyNode} id={onlyNode} />;
  if (total === 1 && onlyEdge) return <EdgeInspector key={onlyEdge} id={onlyEdge} />;
  return (
    <div className={styles.section}>
      <p>{total} 件を選択中</p>
      <DangerButton onClick={() => removeElements(nodeIds, edgeIds)}>選択をすべて削除</DangerButton>
    </div>
  );
}

type Tab = 'props' | 'sg';

export function Inspector() {
  const [tab, setTab] = useState<Tab>('props');
  const sgCount = useCanvasStore((s) => s.securityGroups.length);
  return (
    <Tabs.Root
      className={styles.inspector}
      value={tab}
      onValueChange={(e) => setTab(e.value as Tab)}
      variant='line'
      size='sm'
      colorPalette='aws'
      lazyMount
      unmountOnExit
    >
      <Tabs.List className={styles.tabs}>
        <Tabs.Trigger
          value='props'
          fontSize='sm'
          whiteSpace='nowrap'
          flex='auto'
          justifyContent='center'
          px='3'
        >
          プロパティ
        </Tabs.Trigger>
        <Tabs.Trigger
          value='sg'
          fontSize='sm'
          whiteSpace='nowrap'
          flex='auto'
          justifyContent='center'
          px='3'
        >
          セキュリティグループ ({sgCount})
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value='props' p='0'>
        <SelectionInspector />
      </Tabs.Content>
      <Tabs.Content value='sg' p='0'>
        <SecurityGroupPanel />
      </Tabs.Content>
    </Tabs.Root>
  );
}
