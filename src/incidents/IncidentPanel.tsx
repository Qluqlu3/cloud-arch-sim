import { useState } from 'react';
import { Link } from 'react-router';
import extra from '../challenges/ChallengePanel.module.css';
import base from '../learning/GuidePanel.module.css';
import { RichText } from '../learning/RichText';
import { TopicIcon } from '../learning/TopicIcon';
import { topicTitle } from '../learning/topics';
import { NodeView, Overview, type SelectedNode, type SimSummary } from '../panels/SimMetrics';
import { CollapseButton, PrimaryButton, SecondaryButton } from '../ui/buttons';
import { TextButton } from '../ui/forms';
import { Stars } from '../ui/Stars';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './IncidentPanel.module.css';
import { formatCount, formatPct, type IncidentRun, type IncidentScore } from './incidents';
import type { IncidentProgress, TurnRecord } from './progressStore';
import type { Incident } from './types';

type IncidentPanelProps = {
  incident: Incident;
  number: number;
  next: Incident | null;
  progress: IncidentProgress;
  /** 最後に適用した構成の実行結果 */
  run: IncidentRun;
  /** 1 つ前のターン（なければ初期状態）の実行結果 */
  previous: SimSummary | null;
  pendingChanges: string[];
  selected: SelectedNode | null;
  score: IncidentScore | null;
  onApply: () => void;
  onHint: () => void;
  onGiveUp: () => void;
  onRestart: () => void;
};

function Hints({
  incident,
  used,
  onHint,
}: {
  incident: Incident;
  used: number;
  onHint: () => void;
}) {
  return (
    <div className={base.help}>
      {incident.hints.slice(0, used).map((h, i) => (
        <p key={h} className={base.hint}>
          <span className={base.hintLabel}>ヒント {i + 1}</span>
          {h}
        </p>
      ))}
      {used < incident.hints.length && (
        <div className={base.helpButtons}>
          <SecondaryButton onClick={onHint}>ヒントを見る（−5 点）</SecondaryButton>
        </div>
      )}
    </div>
  );
}

function History({ turns }: { turns: TurnRecord[] }) {
  if (!turns.length) return null;
  return (
    <div>
      <div className={extra.listTitle}>ターンの振り返り</div>
      <ol className={styles.history}>
        {turns.map((t) => (
          <li key={t.turn}>
            <div className={styles.historyHead}>
              <strong>ターン {t.turn}</strong>
              <span>
                成功率 {formatPct(t.successRate)}・{t.successRate === 0 ? '—' : `${t.latencyMs}ms`}
                ・$
                {formatCount(t.costUsd)}
              </span>
              {t.resolved && (
                <StatusBadge tone='ok' ml='0'>
                  解決
                </StatusBadge>
              )}
            </div>
            <ul>
              {t.changes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Topics({ incident }: { incident: Incident }) {
  return (
    <div className={base.topics}>
      {incident.topics.map((t) => (
        <Link key={t} to={`/guide/${t}`} className={`${base.topic} ${extra.topicLink}`}>
          <TopicIcon topic={t} size={18} />
          {topicTitle(t)}
        </Link>
      ))}
    </div>
  );
}

function Explanation({ incident }: { incident: Incident }) {
  return (
    <>
      <div className={base.badLabel}>根本原因</div>
      <RichText text={incident.rootCause} className={base.why} />
      <div className={base.whyLabel}>解説</div>
      <RichText text={incident.explanation} className={base.why} />
      <Topics incident={incident} />
    </>
  );
}

function SolvedView(props: IncidentPanelProps) {
  const { incident, progress, score, next } = props;
  return (
    <div className={base.body}>
      <div className={base.cleared}>
        <div className={base.clearedTitle}>解決！</div>
        {score && !progress.gaveUp ? (
          <>
            <div className={extra.score}>
              <strong>{score.total}</strong> 点
              {progress.bestScore !== undefined && (
                <span className={extra.best}>ベスト {progress.bestScore} 点</span>
              )}
            </div>
            <ul className={extra.parts}>
              {score.parts.map((p) => (
                <li key={p.label}>
                  <span>{p.label}</span>
                  <span>{p.points > 0 ? `+${p.points}` : p.points}</span>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <span className={extra.note}>解説を見たあとの解決なので、点数は記録されません。</span>
        )}
      </div>
      <Overview sim={props.run.sim} previous={props.previous} />
      <Explanation incident={incident} />
      <History turns={progress.turns} />
      {next ? (
        <PrimaryButton asChild>
          <Link to={`/incidents/${next.id}`}>次のインシデントへ: {next.title}</Link>
        </PrimaryButton>
      ) : (
        <PrimaryButton asChild>
          <Link to='/incidents'>インシデント一覧へ</Link>
        </PrimaryButton>
      )}
      <SecondaryButton onClick={props.onRestart}>最初からやり直す</SecondaryButton>
    </div>
  );
}

function WorkingView(props: IncidentPanelProps) {
  const { incident, progress, run, pendingChanges, number } = props;
  const turn = progress.turns.length;
  const alarm = run.outcomes.some(
    (o) => ['success', 'latency'].includes(o.check.id) && !o.result.pass,
  );
  // メトリクスが回復しても解決にならないときだけ、構成の条件を明かす
  const unmet = alarm ? [] : run.outcomes.filter((o) => !o.result.pass);
  return (
    <div className={base.body}>
      <div className={extra.meta}>
        <span className={base.stepLabel}>インシデント {number}</span>
        <Stars n={incident.difficulty} />
        <span className={styles.turn}>{turn === 0 ? '発生直後' : `ターン ${turn} 適用後`}</span>
      </div>

      <div className={alarm ? styles.alarm : styles.alarmOk}>
        <div className={styles.alarmHead}>
          <span className={styles.alarmState}>{alarm ? 'ALARM' : 'OK'}</span>
          <strong>{incident.alert.name}</strong>
        </div>
        <span>{incident.alert.condition}</span>
      </div>

      <details className={styles.report} open={turn === 0}>
        <summary>状況の報告</summary>
        <RichText text={incident.report} className={base.instruction} />
      </details>

      <Overview sim={run.sim} previous={props.previous} />

      {unmet.length > 0 && (
        <div className={styles.unmet}>
          <strong>利用者への影響は収まりましたが、まだ解決とは言えません</strong>
          <ul>
            {unmet.map((o) => (
              <li key={o.check.id}>{o.check.label}</li>
            ))}
          </ul>
        </div>
      )}

      <div>
        <div className={extra.listTitle}>調査</div>
        <NodeView
          selected={props.selected}
          placeholder='キャンバスのノードを選ぶと、そのノードのメトリクスとログが見られます（調査はターンを消費しません）。'
          unmeasured='まだ適用していないノードです。「変更を適用」すると計測されます。'
        />
      </div>

      <div>
        <div className={extra.listTitle}>
          未適用の変更<span>{pendingChanges.length} 件</span>
        </div>
        {pendingChanges.length ? (
          <ul className={styles.changes}>
            {pendingChanges.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        ) : (
          <p className={styles.placeholder}>キャンバスで構成を変更すると、ここに一覧が出ます。</p>
        )}
        <PrimaryButton onClick={props.onApply} disabled={!pendingChanges.length}>
          変更を適用（ターン {turn + 1}）
        </PrimaryButton>
      </div>

      <Hints incident={incident} used={progress.hintsUsed} onHint={props.onHint} />

      {progress.gaveUp ? (
        <Explanation incident={incident} />
      ) : (
        <TextButton color='fg.muted' textDecoration='underline' onClick={props.onGiveUp}>
          あきらめて解説を見る
        </TextButton>
      )}
      <History turns={progress.turns} />
    </div>
  );
}

/** インシデントモードの左上パネル */
export function IncidentPanel(props: IncidentPanelProps) {
  const [collapsed, setCollapsed] = useState(false);
  return (
    <section
      className={`${base.panel} ${styles.panel} ${collapsed ? base.collapsed : ''}`}
      aria-label='インシデント'
    >
      <header className={base.panelHeader}>
        <span className={base.panelTitle}>{props.incident.title}</span>
        <CollapseButton onClick={() => setCollapsed(!collapsed)} aria-expanded={!collapsed}>
          {collapsed ? '開く' : 'たたむ'}
        </CollapseButton>
      </header>
      {!collapsed &&
        (props.progress.solved ? <SolvedView {...props} /> : <WorkingView {...props} />)}
    </section>
  );
}
