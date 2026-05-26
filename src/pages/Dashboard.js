import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [message, setMessage] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editJob, setEditJob] = useState(null);
  const [filter, setFilter] = useState('ALL');

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    status: 'APPLIED',
    notes: ''
  });

  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/jobs', {
        headers: { 'Authorization': 'Bearer ' + token }
      });
      if (response.status === 401) {
        navigate('/login');
        return;
      }
      const data = await response.json();
      setJobs(data);
    } catch (error) {
      setMessage('Could not load jobs.');
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editJob
        ? 'http://localhost:8080/api/jobs/' + editJob.id
        : 'http://localhost:8080/api/jobs';
      const method = editJob ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + token
        },
        body: JSON.stringify(formData)
      });

      if (response.ok) {
        setShowForm(false);
        setEditJob(null);
        setFormData({ company: '', role: '', status: 'APPLIED', notes: '' });
        fetchJobs();
      }
    } catch (error) {
      setMessage('Something went wrong.');
    }
  };

  const handleEdit = (job) => {
    setEditJob(job);
    setFormData({
      company: job.company,
      role: job.role,
      status: job.status,
      notes: job.notes || ''
    });
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    await fetch('http://localhost:8080/api/jobs/' + id, {
      method: 'DELETE',
      headers: { 'Authorization': 'Bearer ' + token }
    });
    fetchJobs();
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('email');
    navigate('/login');
  };

  const filteredJobs = filter === 'ALL'
    ? jobs
    : jobs.filter(j => j.status === filter);

  const statusColor = {
    APPLIED: '#4361ee',
    INTERVIEW: '#f4a261',
    OFFER: '#2a9d8f',
    REJECTED: '#e63946'
  };

  return (
    <div style={styles.container}>

      {/* Header */}
      <div style={styles.header}>
        <h2 style={styles.headerTitle}>Job Tracker</h2>
        <button style={styles.logoutBtn} onClick={handleLogout}>
          Logout
        </button>
      </div>

      {/* Stats */}
      <div style={styles.statsRow}>
        {['ALL', 'APPLIED', 'INTERVIEW', 'OFFER', 'REJECTED'].map(s => (
          <div
            key={s}
            style={{
              ...styles.statCard,
              borderBottom: filter === s ? '3px solid #4361ee' : '3px solid transparent',
              cursor: 'pointer'
            }}
            onClick={() => setFilter(s)}
          >
            <div style={styles.statNum}>
              {s === 'ALL' ? jobs.length : jobs.filter(j => j.status === s).length}
            </div>
            <div style={styles.statLabel}>{s}</div>
          </div>
        ))}
      </div>

      {/* Add Job Button */}
      <div style={styles.toolbar}>
        <h3 style={{ margin: 0 }}>
          {filter === 'ALL' ? 'All Applications' : filter}
          {' '}({filteredJobs.length})
        </h3>
        <button
          style={styles.addBtn}
          onClick={() => {
            setEditJob(null);
            setFormData({ company: '', role: '', status: 'APPLIED', notes: '' });
            setShowForm(true);
          }}
        >
          + Add Job
        </button>
      </div>

      {message && <p style={styles.message}>{message}</p>}

      {/* Add / Edit Form */}
      {showForm && (
        <div style={styles.formCard}>
          <h3 style={{ marginTop: 0 }}>
            {editJob ? 'Edit Job' : 'Add New Job'}
          </h3>
          <form onSubmit={handleSubmit}>
            <input
              style={styles.input}
              type="text"
              name="company"
              placeholder="Company Name"
              value={formData.company}
              onChange={handleChange}
              required
            />
            <input
              style={styles.input}
              type="text"
              name="role"
              placeholder="Job Role"
              value={formData.role}
              onChange={handleChange}
              required
            />
            <select
              style={styles.input}
              name="status"
              value={formData.status}
              onChange={handleChange}
            >
              <option value="APPLIED">Applied</option>
              <option value="INTERVIEW">Interview</option>
              <option value="OFFER">Offer</option>
              <option value="REJECTED">Rejected</option>
            </select>
            <textarea
              style={{ ...styles.input, height: '80px', resize: 'vertical' }}
              name="notes"
              placeholder="Notes (optional)"
              value={formData.notes}
              onChange={handleChange}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button style={styles.addBtn} type="submit">
                {editJob ? 'Update' : 'Save'}
              </button>
              <button
                style={styles.cancelBtn}
                type="button"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Job Cards */}
      <div style={styles.jobGrid}>
        {filteredJobs.length === 0 && (
          <p style={{ color: '#888' }}>No jobs found. Add your first application!</p>
        )}
        {filteredJobs.map(job => (
          <div key={job.id} style={styles.jobCard}>
            <div style={styles.jobTop}>
              <div>
                <div style={styles.jobCompany}>{job.company}</div>
                <div style={styles.jobRole}>{job.role}</div>
              </div>
              <span style={{
                ...styles.statusBadge,
                backgroundColor: statusColor[job.status] + '20',
                color: statusColor[job.status]
              }}>
                {job.status}
              </span>
            </div>
            {job.notes && (
              <div style={styles.jobNotes}>{job.notes}</div>
            )}
            <div style={styles.jobDate}>
              Applied: {job.appliedDate}
            </div>
            <div style={styles.jobActions}>
              <button
                style={styles.editBtn}
                onClick={() => handleEdit(job)}
              >
                Edit
              </button>
              <button
                style={styles.deleteBtn}
                onClick={() => handleDelete(job.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f2f5', padding: '0 0 40px 0' },
  header: { backgroundColor: '#1a1a2e', padding: '16px 32px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  headerTitle: { color: 'white', margin: 0 },
  logoutBtn: { backgroundColor: 'transparent', color: 'white', border: '1px solid white', borderRadius: '8px', padding: '8px 16px', cursor: 'pointer' },
  statsRow: { display: 'flex', gap: '12px', padding: '20px 32px', flexWrap: 'wrap' },
  statCard: { backgroundColor: 'white', borderRadius: '10px', padding: '16px 24px', textAlign: 'center', flex: 1, minWidth: '80px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  statNum: { fontSize: '28px', fontWeight: 'bold', color: '#1a1a2e' },
  statLabel: { fontSize: '11px', color: '#888', marginTop: '4px' },
  toolbar: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 32px', marginBottom: '16px' },
  addBtn: { backgroundColor: '#4361ee', color: 'white', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px' },
  cancelBtn: { backgroundColor: '#eee', color: '#333', border: 'none', borderRadius: '8px', padding: '10px 20px', cursor: 'pointer', fontSize: '14px' },
  message: { textAlign: 'center', color: '#e63946' },
  formCard: { backgroundColor: 'white', borderRadius: '12px', padding: '24px', margin: '0 32px 24px 32px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)' },
  input: { width: '100%', padding: '10px 12px', marginBottom: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', boxSizing: 'border-box' },
  jobGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px', padding: '0 32px' },
  jobCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.06)' },
  jobTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' },
  jobCompany: { fontWeight: 'bold', fontSize: '16px', color: '#1a1a2e' },
  jobRole: { color: '#555', fontSize: '14px', marginTop: '2px' },
  statusBadge: { fontSize: '11px', padding: '4px 10px', borderRadius: '20px', fontWeight: 'bold' },
  jobNotes: { fontSize: '13px', color: '#888', marginBottom: '8px', fontStyle: 'italic' },
  jobDate: { fontSize: '12px', color: '#aaa', marginBottom: '12px' },
  jobActions: { display: 'flex', gap: '8px' },
  editBtn: { backgroundColor: '#f0f2f5', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '13px' },
  deleteBtn: { backgroundColor: '#ffe8e8', color: '#e63946', border: 'none', borderRadius: '6px', padding: '6px 14px', cursor: 'pointer', fontSize: '13px' }
};

export default Dashboard;