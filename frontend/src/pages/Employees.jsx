import { useState, useEffect, useCallback } from 'react';
import { Card, CardHeader } from '../components/Card';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { Loading } from '../components/Loading';
import { EmptyState } from '../components/EmptyState';
import { ErrorMessage } from '../components/ErrorMessage';
import { api } from '../api/client';
import styles from './Employees.module.css';

export function Employees() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [form, setForm] = useState({
    employee_id: '',
    full_name: '',
    email: '',
    department: '',
  });
  const [deletingId, setDeletingId] = useState(null);

  const fetchEmployees = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.employees.list();
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(e.message || 'Failed to load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEmployees();
  }, [fetchEmployees]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError(null);
    const payload = {
      employee_id: form.employee_id.trim(),
      full_name: form.full_name.trim(),
      email: form.email.trim().toLowerCase(),
      department: form.department.trim(),
    };
    if (!payload.employee_id || !payload.full_name || !payload.email || !payload.department) {
      setFormError('All fields are required.');
      return;
    }
    setSubmitting(true);
    try {
      await api.employees.create(payload);
      setForm({ employee_id: '', full_name: '', email: '', department: '' });
      setFormOpen(false);
      fetchEmployees();
    } catch (e) {
      setFormError(e.message || 'Failed to add employee.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, employeeId) => {
    if (!confirm(`Delete employee ${employeeId}? This will also remove their attendance records.`)) return;
    setDeletingId(id);
    try {
      await api.employees.delete(id);
      fetchEmployees();
    } catch (e) {
      alert(e.message || 'Failed to delete employee.');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <Loading message="Loading employees..." />;
  if (error) return <ErrorMessage message={error} onRetry={fetchEmployees} />;

  return (
    <div className={styles.page}>
      <Card>
        <CardHeader
          title="Employees"
          action={
            <Button onClick={() => { setFormOpen(!formOpen); setFormError(null); }}>
              {formOpen ? 'Cancel' : 'Add Employee'}
            </Button>
          }
        />
        {formOpen && (
          <form className={styles.form} onSubmit={handleSubmit}>
            {formError && <div className={styles.formError}>{formError}</div>}
            <div className={styles.formGrid}>
              <Input
                label="Employee ID"
                value={form.employee_id}
                onChange={(e) => setForm((f) => ({ ...f, employee_id: e.target.value }))}
                placeholder="e.g. EMP001"
                required
              />
              <Input
                label="Full Name"
                value={form.full_name}
                onChange={(e) => setForm((f) => ({ ...f, full_name: e.target.value }))}
                placeholder="John Doe"
                required
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                placeholder="john@company.com"
                required
              />
              <Input
                label="Department"
                value={form.department}
                onChange={(e) => setForm((f) => ({ ...f, department: e.target.value }))}
                placeholder="e.g. Engineering"
                required
              />
            </div>
            <div className={styles.formActions}>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Adding...' : 'Add Employee'}
              </Button>
            </div>
          </form>
        )}
        <div className={styles.content}>
          {list.length === 0 ? (
            <EmptyState
              message="No employees yet. Add your first employee to get started."
              action={
                !formOpen && (
                  <Button onClick={() => setFormOpen(true)}>Add Employee</Button>
                )
              }
            />
          ) : (
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Employee ID</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {list.map((emp) => (
                  <tr key={emp.id}>
                    <td>{emp.employee_id}</td>
                    <td>{emp.full_name}</td>
                    <td>{emp.email}</td>
                    <td>{emp.department}</td>
                    <td>
                      <Button
                        variant="danger"
                        size="small"
                        disabled={deletingId === emp.id}
                        onClick={() => handleDelete(emp.id, emp.employee_id)}
                      >
                        {deletingId === emp.id ? 'Deleting...' : 'Delete'}
                      </Button>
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
