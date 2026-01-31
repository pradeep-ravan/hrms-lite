import styles from './ErrorMessage.module.css';

export function ErrorMessage({ message, onRetry }) {
  return (
    <div className={styles.wrap}>
      <p className={styles.message}>{message}</p>
      {onRetry && (
        <button type="button" className={styles.retry} onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
