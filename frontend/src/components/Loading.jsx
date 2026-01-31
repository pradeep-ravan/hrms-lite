import styles from './Loading.module.css';

export function Loading({ message = 'Loading...' }) {
  return (
    <div className={styles.wrap}>
      <div className={styles.spinner} aria-hidden />
      <p className={styles.message}>{message}</p>
    </div>
  );
}
