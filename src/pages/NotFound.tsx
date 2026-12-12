import { Link } from 'react-router';
import styles from './NotFound.module.css';

/** URL の ID に当たるレッスン・問題などが無いときの画面 */
export function NotFound({
  message,
  backTo,
  backLabel,
}: {
  message: string;
  backTo: string;
  backLabel: string;
}) {
  return (
    <main className={styles.notFound}>
      <p>{message}</p>
      <Link to={backTo}>{backLabel}</Link>
    </main>
  );
}
