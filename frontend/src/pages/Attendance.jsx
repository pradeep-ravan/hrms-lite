import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Input, Select } from '../components/Input';
import { Loading } from '../components/Loading';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { api } from '../api/client';
import styles from './Attendance.module.css';

export function Attendance() {
  const [employees, setEmployees] = useState([]);
  const [attendanceList, setAttendanceList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterEmployeeId, setFilterEmployeeId] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [markOpen, setMarkOpen] = useState(false);
  const [markForm, setMarkForm] = useState({ employee: '', date: '', status: 'Present' });
  const [markError, setMarkError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchEmployees = useCallback(async () => {
    try {
      const data = await api.employees.list();
      setEmployees(Array.isArray(data) ? data : []);
    } catch {
      setEmployees([]);
    }
  }, []);

  const fetchAttendance = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (filterEmployeeId) params.employee_id = filterEmployeeId;
      if (filterDate) params.date = filterDate;
      const data = await api.attendance.list(params);
      setAttendanceList(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Failed to load attendance.');
    } finally {
      setLoading(false);
    }
  }, [filterEmployeeId, filterDate]);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleMarkSubmit = async (e) => {
    e.preventDefault();
    setMarkError(null);
    if (!markForm.employee || !markForm.date || !markForm.status) {
      setMarkError('Employee, date, and status are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.attendance.create({
        employee: Number(markForm.employee),
        date: markForm.date,
        status: markForm.status,
      });
      setMarkForm({ employee: '', date: '', status: 'Present' });
      setMarkOpen(false);
      fetchAttendance();
    } catch (e) {
      setMarkError(e.message || 'Failed to mark attendance.');
    } finally {
      setSubmitting(false);
    }
  };

  const statusOptions = [
    { value: 'Present', label: 'Present' },
    { value: 'Absent', label: 'Absent' },
  ];
  const employeeOptions = employees.map((e) => ({ value: String(e.id), label: `${e.employee_id} - ${e.full_name}` }));

  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className={styles.page}>
      <Card>
        <CardHeader
          title="Attendance"
          action={
            <Button onClick={() => { setMarkOpen(!markOpen); setMarkError(null); }}>
              {markOpen ? 'Cancel' : 'Mark Attendance'}
            </Button>
          }
        />
        {markOpen && (
          <form className={styles.form} onSubmit={handleMarkSubmit}>
            {markError && <div className={styles.formError}>{markError}</div>}
            <div className={styles.formGrid}>
              <Select
                label="Employee"
                value={markForm.employee}
                onChange={(e) => setMarkForm((f) => ({ ...f, employee: e.target.value }))}
                options={employeeOptions}
                required
              />
              <Input
                label="Date"
                type="date"
                value={markForm.date}
                onChange={(e) => setMarkForm((f) => ({ ...f, date: e.target.value }))}
                max={today}
                required
              />
              <Select
                label="Status"
                value={markForm.status}
                onChange={(e) => setMarkForm((f) => ({ ...f, status: e.target.value }))}
                options={statusOptions}
              />
            </div>
            <div className={styles.formActions}>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </form>
        )}
        <div className={styles.filters}>
          <Input
            label="Filter by Employee ID"
            value={filterEmployeeId}
            onChange={(e) => setFilterEmployeeId(e.target.value)}
            placeholder="e.g. EMP001"
          />
          <Input
            label="Filter by Date"
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
          <div className={styles.filterActions}>
            <Button variant="secondary" onClick={fetchAttendance}>Apply</Button>
          </div>
        </div>
        <div className={styles.content}>
          {loading ? (
            <Loading message="Loading attendance..." />
          ) : error ? (
            <ErrorMessage message={error} onRetry={fetchAttendance} />
          ) : attendanceList.length === 0 ? (
            <EmptyState
              message="No attendance records found. Mark attendance for an employee to get started."
              action={
                !markOpen && employees.length > 0 && (
                  <Button onClick={() => setMarkOpen(true)}>Mark Attendance</Button>
                )
              }
            />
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
                {attendanceList.map((row) => (
                  <tr key={row.id}>
                    <td>{row.employee_id}</td>
                    <td>{row.employee_name}</td>
                    <td>{row.date}</td>
                    <td>
                      <span className={row.status === 'Present' ? styles.statusPresent : styles.statusAbsent}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>
      {employees.length > 0 && (
        <Card className={styles.viewByEmployee}>
          <CardHeader title="View by employee" />
          <div className={styles.employeeList}>
            {employees.map((emp) => (
              <EmployeeAttendanceRow key={emp.id} employee={emp} />
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

function EmployeeAttendanceRow({ employee }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [dateFilter, setDateFilter] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await api.attendance.byEmployee(employee.employee_id, dateFilter || undefined);
      setRecords(Array.isArray(data) ? data : []);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [employee.employee_id, dateFilter]);

  useEffect(() => {
    if (expanded) load();
  }, [expanded, load]);

  const presentCount = records.filter((r) => r.status === 'Present').length;

  return (
    <div className={styles.employeeRow}>
      <button
        type="button"
        className={styles.employeeRowHeader}
        onClick={() => setExpanded(!expanded)}
      >
        <span className={styles.employeeRowName}>
          {employee.employee_id} — {employee.full_name}
        </span>
        {expanded && (
          <span className={styles.presentBadge}>
            {presentCount} present
          </span>
        )}
      </button>
      {expanded && (
        <div className={styles.employeeRowBody}>
          <div className={styles.employeeRowFilter}>
            <Input
              label="Date filter"
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
            />
            <Button variant="secondary" size="small" onClick={load}>Refresh</Button>
          </div>
          {loading ? (
            <Loading message="Loading..." />
          ) : records.length === 0 ? (
            <p className={styles.noRecords}>No attendance records.</p>
          ) : (
            <table className={styles.miniTable}>
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r) => (
                  <tr key={r.id}>
                    <td>{r.date}</td>
                    <td className={r.status === 'Present' ? styles.statusPresent : styles.statusAbsent}>
                      {r.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
