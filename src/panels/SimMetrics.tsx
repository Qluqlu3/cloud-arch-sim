import { kindLabel, type NodeKind } from '../engine/catalog';
import { formatCount, formatPct } from '../engine/simulator/format';
import type { NodeMetrics, NodeStatus, SimResult } from '../engine/simulator/types';
import { Meter } from '../ui/Meter';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './SimMetrics.module.css';

/** シミュレーション結果の表示。インシデントとサンドボックスで共通 */

export type SelectedNode = {
  id: string;
  name: string;
  kind: NodeKind;
  /** 最後に適用した構成でのメトリクス（未適用のノードは undefined） */
  metrics?: NodeMetrics;
};

/** 前回と比べる値（増減の矢印を出す） */
export type SimSummary = Pick<SimResult, 'successRate' | 'latencyMs' | 'costUsd'>;

const STATUS_LABEL: Record<NodeStatus, string> = {
  ok: '正常',
  warn: '注意',
  crit: '異常',
  down: '停止',
  idle: 'リクエストなし',
};

function Delta({ now, before, better }: { now: number; before?: number; better: 'up' | 'down' }) {
  if (before === undefined || Math.abs(now - before) < 1e-6) return null;
  const improved = better === 'up' ? now > before : now < before;
  return (
    <span className={improved ? styles.better : styles.worse}>{now > before ? '▲' : '▼'}</span>
  );
}

export function Overview({ sim, previous }: { sim: SimResult; previous?: SimSummary | null }) {
  return (
    <div className={styles.overview}>
      <div className={styles.stat}>
        <span>成功率</span>
        <strong className={sim.successRate < 0.999 ? styles.bad : undefined}>
          {formatPct(sim.successRate)}
          <Delta now={sim.successRate} before={previous?.successRate} better='up' />
        </strong>
      </div>
      <div className={styles.stat}>
        <span>応答時間 p95</span>
        <strong>
          {sim.successRate === 0 ? '—' : `${formatCount(sim.latencyMs)}ms`}
          <Delta now={sim.latencyMs} before={previous?.latencyMs} better='down' />
        </strong>
      </div>
      <div className={styles.stat}>
        <span>月額の概算</span>
        <strong>
          ${formatCount(sim.costUsd)}
          <Delta now={sim.costUsd} before={previous?.costUsd} better='down' />
        </strong>
      </div>
      <div className={styles.stat}>
        <span>リクエスト</span>
        <strong>{formatCount(sim.rps)}/秒</strong>
      </div>
      {sim.backlog > 0 && (
        <div className={styles.stat}>
          <span>キューの滞留</span>
          <strong className={styles.bad}>+{formatCount(sim.backlog)}/秒</strong>
        </div>
      )}
    </div>
  );
}

/**
 * 選択中のノードのメトリクスとログ。
 * placeholder: ノードを選んでいないとき、unmeasured: 選んだノードのメトリクスが無いときに出す文言（モードで違う）
 */
export function NodeView({
  selected,
  placeholder,
  unmeasured,
}: {
  selected: SelectedNode | null;
  placeholder: string;
  unmeasured: string;
}) {
  if (!selected) {
    return <p className={styles.placeholder}>{placeholder}</p>;
  }
  const m = selected.metrics;
  return (
    <div className={styles.node}>
      <div className={styles.nodeHead}>
        <strong>{selected.name}</strong>
        <span className={styles.kind}>{kindLabel(selected.kind)}</span>
        {m && <StatusBadge tone={m.status}>{STATUS_LABEL[m.status]}</StatusBadge>}
      </div>
      {!m ? (
        <p className={styles.placeholder}>{unmeasured}</p>
      ) : (
        <>
          <dl className={styles.metrics}>
            <dt>負荷</dt>
            <dd>{formatCount(m.load)} req/s</dd>
            <dt>処理能力</dt>
            <dd>{m.capacity === null ? '上限なし' : `${formatCount(m.capacity)} req/s`}</dd>
            {m.capacity !== null && (
              <>
                <dt>利用率</dt>
                <dd>
                  <Meter
                    ratio={m.utilization}
                    tone={m.utilization >= 0.9 ? 'crit' : m.utilization >= 0.7 ? 'warn' : 'ok'}
                    width='80px'
                    label='利用率'
                  />
                  {Math.round(m.utilization * 100)}%
                </dd>
              </>
            )}
            <dt>エラー率</dt>
            <dd className={m.errorRate > 0.001 ? styles.bad : undefined}>
              {formatPct(m.errorRate)}
            </dd>
            <dt>応答時間</dt>
            <dd>{m.status === 'down' ? '—' : `${formatCount(m.latencyMs)}ms（この先を含む）`}</dd>
            {m.backlog !== undefined && (
              <>
                <dt>滞留</dt>
                <dd className={m.backlog > 0 ? styles.bad : undefined}>
                  +{formatCount(m.backlog)} 件/秒
                </dd>
              </>
            )}
          </dl>
          <ol className={styles.logs} aria-label='ログ'>
            {m.logs.length === 0 && <li className={styles.logInfo}>ログはありません</li>}
            {m.logs.map((l) => (
              <li
                key={`${l.level}:${l.text}`}
                className={
                  l.level === 'ERROR'
                    ? styles.logError
                    : l.level === 'WARN'
                      ? styles.logWarn
                      : styles.logInfo
                }
              >
                <span>{l.level}</span> {l.text}
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  );
}
