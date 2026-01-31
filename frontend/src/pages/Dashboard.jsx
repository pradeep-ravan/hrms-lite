import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader } from '../components/Card';
import { Loading } from '../components/Loading';
import { ErrorMessage } from '../components/ErrorMessage';
import { api } from '../api/client';
import styles from './Dashboard.module.css';

export function Dashboard() {
  const [employees, setEmployees] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [empData, attData] = await Promise.all([
        api.employees.list(),
        api.attendance.list(),
      ]);
      setEmployees(Array.isArray(empData) ? empData : []);
      setAttendance(Array.isArray(attData) ? attData : []);
    } catch (e) {
      setError(e.message || 'Failed to load dashboard.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (loading) return <Loading message="Loading dashboard..." />;
  if (error) return <ErrorMessage message={error} onRetry={load} />;

  const presentCount = attendance.filter((a) => a.status === 'Present').length;
  const recentAttendance = attendance.slice(0, 10);

  return (
    <div className={styles.page}>
      <div className={styles.summary}>
        <div className={styles.stat}>
          <span className={styles.statValue}>{employees.length}</span>
          <span className={styles.statLabel}>Total Employees</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{attendance.length}</span>
          <span className={styles.statLabel}>Attendance Records</span>
        </div>
        <div className={styles.stat}>
          <span className={styles.statValue}>{presentCount}</span>
          <span className={styles.statLabel}>Present Days (total)</span>
        </div>
      </div>
      <Card>
        <CardHeader title="Recent attendance" />
        <div className={styles.content}>
          {recentAttendance.length === 0 ? (
            <p className={styles.empty}>No attendance records yet.</p>
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Name</th>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentAttendance.map((row) => (
                  <tr key={row.id}>
                    <td>{row.employee_id}</td>
                    <td>{row.employee_name}</td>
                    <td>{row.date}</td>
                    <td className={row.status === 'Present' ? styles.present : styles.absent}>
                      {row.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
    </div>
  );
}
