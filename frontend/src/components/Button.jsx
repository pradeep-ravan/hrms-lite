import styles from './Button.module.css';

export function Button({ children, variant = 'primary', size, type = 'button', disabled, className = '', ...props }) {
  return (
    <button
      type={type}
      className={`${styles.btn} ${styles[variant]} ${size === 'small' ? styles.small : ''} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
