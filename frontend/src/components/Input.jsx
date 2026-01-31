import styles from './Input.module.css';

export function Input({ label, error, id, className = '', ...props }) {
  const inputId = id || `input-${Math.random().toString(36).slice(2)}`;
  return (
    <div className={`${styles.wrap} ${className}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <input id={inputId} className={`${styles.input} ${error ? styles.error : ''}`} {...props} />
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}

export function Select({ label, options, error, id, className = '', ...props }) {
  const inputId = id || `select-${Math.random().toString(36).slice(2)}`;
  return (
    <div className={`${styles.wrap} ${className}`}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}
      <select id={inputId} className={`${styles.input} ${styles.select} ${error ? styles.error : ''}`} {...props}>
        <option value="">Select...</option>
        {options?.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <span className={styles.errorText}>{error}</span>}
    </div>
  );
}
