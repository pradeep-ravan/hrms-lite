import styles from './EmptyState.module.css';

export function EmptyState({ message, action }) {
  return (
    <div className={styles.wrap}>
      <p className={styles.message}>{message}</p>
      {action}
    </div>
  );
}
