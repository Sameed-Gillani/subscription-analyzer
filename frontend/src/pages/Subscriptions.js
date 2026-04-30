import React, { useEffect, useState } from 'react';
import { getSubscriptions, createSubscription, updateSubscription, deleteSubscription } from '../api';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  'Entertainment', 'Music', 'Software & SaaS', 'Fitness & Health',
  'News & Education', 'Cloud Storage', 'Gaming', 'Utilities', 'Shopping', 'Other',
];

const EMPTY_FORM = {
  name: '', cost: '', billingCycle: 'monthly', startDate: '',
  category: '', notes: '', isActive: true,
};

const Subscriptions = () => {
  const { user } = useAuth();
  const [subs, setSubs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSubscriptions(user.token).then((s) => {
      setSubs(Array.isArray(s) ? s : []);
      setLoading(false);
    });
  }, [user.token]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.cost || !form.startDate || !form.category) {
      setError('Name, cost, date and category are required');
      return;
    }
    try {
      if (editId) {
        const updated = await updateSubscription(editId, form, user.token);
        if (updated._id) setSubs(subs.map((s) => (s._id === editId ? updated : s)));
        else setError(updated.message || 'Update failed');
      } else {
        const created = await createSubscription(form, user.token);
        if (created._id) setSubs([created, ...subs]);
        else setError(created.errors?.[0]?.msg || created.message || 'Create failed');
      }
      setForm(EMPTY_FORM);
      setEditId(null);
      setShowForm(false);
    } catch { setError('Network error'); }
  };

  const handleEdit = (sub) => {
    setForm({
      name: sub.name, cost: sub.cost, billingCycle: sub.billingCycle,
      startDate: sub.startDate?.substring(0, 10),
      category: sub.category,
      notes: sub.notes || '', isActive: sub.isActive,
    });
    setEditId(sub._id);
    setShowForm(true);
    window.scrollTo(0, 0);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this subscription?')) return;
    await deleteSubscription(id, user.token);
    setSubs(subs.filter((s) => s._id !== id));
  };

  const handleCancel = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(false); setError(''); };

  if (loading) return <div className="loading-screen">Loading...</div>;

  return (
    <div className="page">
      <div className="page-header">
        <h2>My Subscriptions</h2>
        {!showForm && <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add New</button>}
      </div>

      {showForm && (
        <div className="form-card">
          <h3>{editId ? 'Edit Subscription' : 'Add Subscription'}</h3>
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit} className="sub-form">
            <div className="form-row">
              <div className="form-group">
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} placeholder="Netflix, Spotify..." />
              </div>
              <div className="form-group">
                <label>Cost (PKR)</label>
                <input name="cost" type="number" min="0" step="0.01" value={form.cost} onChange={handleChange} placeholder="1500" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Billing Cycle</label>
                <select name="billingCycle" value={form.billingCycle} onChange={handleChange}>
                  <option value="monthly">Monthly</option>
                  <option value="yearly">Yearly</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>
              <div className="form-group">
                <label>Start Date</label>
                <input name="startDate" type="date" value={form.startDate} onChange={handleChange} />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={form.category} onChange={handleChange}>
                  <option value="">Select category</option>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Notes</label>
                <input name="notes" value={form.notes} onChange={handleChange} placeholder="Optional..." />
              </div>
            </div>
            {editId && (
              <div className="form-group checkbox-group">
                <label><input type="checkbox" name="isActive" checked={form.isActive} onChange={handleChange} /> Active</label>
              </div>
            )}
            <div className="form-actions">
              <button type="submit" className="btn-primary">{editId ? 'Update' : 'Save'}</button>
              <button type="button" className="btn-secondary" onClick={handleCancel}>Cancel</button>
            </div>
          </form>
        </div>
      )}

      {subs.length === 0 ? (
        <div className="empty-state">No subscriptions yet. Add your first one above.</div>
      ) : (
        <div className="sub-list">
          {subs.map((s) => (
            <div key={s._id} className={`sub-item ${!s.isActive ? 'inactive' : ''}`}>
              <div className="sub-info">
                <span className="sub-name">{s.name} {!s.isActive && <span className="badge-inactive">Inactive</span>}</span>
                <span className="sub-cat">{s.category}</span>
                {s.notes && <span className="sub-notes">{s.notes}</span>}
              </div>
              <span className="sub-cost">PKR {s.cost} <small>/{s.billingCycle}</small></span>
              <div className="sub-actions">
                <button className="btn-edit" onClick={() => handleEdit(s)}>Edit</button>
                <button className="btn-delete" onClick={() => handleDelete(s._id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Subscriptions;
