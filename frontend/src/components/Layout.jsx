import { Link, useLocation } from 'react-router-dom';
import styles from './Layout.module.css';

export function Layout({ children }) {
  const location = useLocation();
  const nav = [
    { path: '/', label: 'Employees' },
    { path: '/attendance', label: 'Attendance' },
    { path: '/dashboard', label: 'Dashboard' },
  ];
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <Link to="/" className={styles.logo}>
          HRMS Lite
        </Link>
        <nav className={styles.nav}>
          {nav.map(({ path, label }) => (
            <Link
              key={path}
              to={path}
              className={`${styles.navLink} ${location.pathname === path ? styles.active : ''}`}
            >
              {label}
            </Link>
          ))}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
