import { Link } from 'react-router';
import { INCIDENTS } from '../incidents/incidents';
import { NEW_INCIDENT, useIncidentStore } from '../incidents/progressStore';
import type { Incident } from '../incidents/types';
import { ProgressBar } from '../ui/ProgressBar';
import { Stars } from '../ui/Stars';
import { StatusBadge } from '../ui/StatusBadge';
import styles from './ListPage.module.css';

function IncidentCard({ incident, number }: { incident: Incident; number: number }) {
  const progress = useIncidentStore((s) => s.incidents[incident.id] ?? NEW_INCIDENT);
  const status = progress.everSolved
    ? progress.bestScore !== undefined
      ? { label: `解決・${progress.bestScore} 点`, tone: 'self' as const }
      : { label: '解決', tone: 'done' as const }
    : progress.turns.length > 0 || progress.hintsUsed > 0
      ? { label: `対応中（${progress.turns.length} ターン）`, tone: 'doing' as const }
      : null;
  return (
    <Link
      to={`/incidents/${incident.id}`}
      className={`${styles.card} ${progress.everSolved ? styles.cleared : ''}`}
    >
      <div className={styles.cardTop}>
        <span className={styles.number}>インシデント {number}</span>
        <Stars n={incident.difficulty} />
        {status && <StatusBadge tone={status.tone}>{status.label}</StatusBadge>}
      </div>
      <h3 className={styles.cardTitle}>{incident.title}</h3>
      <p className={styles.cardSummary}>{incident.summary}</p>
    </Link>
  );
}

export function IncidentsPage() {
  const solved = useIncidentStore(
    (s) => INCIDENTS.filter((i) => s.incidents[i.id]?.everSolved).length,
  );
  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <Link to='/' className={styles.back}>
          ← トップ
        </Link>
        <h1 className={styles.title}>インシデントモード</h1>
        <p className={styles.lead}>
          障害が起きている本番構成を調べて、構成の変更で直します。ノードを選んでメトリクスとログを調べ（何度でも）、構成を変えて「変更を適用」するとターンを
          1 つ使って結果が出ます。少ないターン・ヒントで、過剰な増強をせずに解決するほど高得点です。
        </p>
        <p className={styles.lead}>
          ※ 数値は学習用の目安で、実際の AWS の性能や料金とは一致しません。
        </p>
      </header>
      <section className={styles.section}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>インシデント一覧</h2>
          <ProgressBar done={solved} total={INCIDENTS.length} />
          <span className={styles.sectionProgress}>
            {solved} / {INCIDENTS.length} 解決
          </span>
        </div>
        <div className={styles.cards}>
          {INCIDENTS.map((incident, i) => (
            <IncidentCard key={incident.id} incident={incident} number={i + 1} />
          ))}
        </div>
      </section>
    </main>
  );
}
