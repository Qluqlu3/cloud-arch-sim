import { Link } from 'react-router';
import type { ServiceKind } from '../engine/catalog';
import styles from './ConnectionFlow.module.css';
import { TopicIcon } from './TopicIcon';
import { topicTitle } from './topics';
import type { GuideTopic } from './types';

function Side({ title, kinds }: { title: string; kinds: ServiceKind[] }) {
  return (
    <div className={styles.side}>
      <div className={styles.sideTitle}>{title}</div>
      {kinds.length ? (
        <div className={styles.grid}>
          {kinds.map((k) => (
            <Link key={k} to={`/guide/${k}`} className={styles.item} title={topicTitle(k)}>
              <TopicIcon topic={k} size={30} />
              <span className={styles.itemName}>{topicTitle(k)}</span>
            </Link>
          ))}
        </div>
      ) : (
        <div className={styles.none}>なし</div>
      )}
    </div>
  );
}

function Arrow() {
  return (
    <svg className={styles.arrow} viewBox='0 0 40 16' aria-hidden>
      <path d='M2,8 H30' />
      <path d='M28,2 L38,8 L28,14 z' />
    </svg>
  );
}

/** つながってくる元 → このサービス → つなげる先 を、左から右への流れで見せる */
export function ConnectionFlow({
  topic,
  from,
  to,
}: {
  topic: GuideTopic;
  from: ServiceKind[];
  to: ServiceKind[];
}) {
  return (
    <figure className={styles.flow} aria-label={`${topicTitle(topic)} のつながり`}>
      <Side title='つながってくる元' kinds={from} />
      <Arrow />
      <div className={styles.center}>
        <TopicIcon topic={topic} size={52} />
        <span className={styles.centerName}>{topicTitle(topic)}</span>
      </div>
      <Arrow />
      <Side title='つなげる先' kinds={to} />
      <figcaption className={styles.caption}>
        矢印はリクエストの向き。キャンバスでは、左のものからこのサービスへ、このサービスから右のものへ線を引ける
      </figcaption>
    </figure>
  );
}
