import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventApi } from '../api/client';
import { Calendar, MapPin, Plus, AlertCircle } from 'lucide-react';

const CreateEventPage = () => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please provide an event name.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await eventApi.createEvent({
        title,
        description,
        date: date || null,
        location,
      });

      if (res.data.success && res.data.event) {
        navigate(`/events/${res.data.event.id}`);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to create event.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem 5rem', maxWidth: '600px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
          Create your event
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          Give your event a name and invite attendees to find their photos.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="card" style={{ padding: '2.25rem 2rem' }}>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Event name *</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Annual Tech Summit 2026 / Hackathon / Wedding"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description (optional)</label>
            <textarea
              className="form-textarea"
              rows={3}
              placeholder="Brief description or welcome message for your attendees..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Event date</label>
              <input
                type="date"
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Location or venue</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Grand Auditorium / Jaipur"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: '0.75rem' }}
            disabled={loading}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{
                  width: '16px',
                  height: '16px',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#ffffff',
                  borderRadius: '50%'
                }} className="animate-spin" />
                Creating event...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Plus size={17} />
                <span>Create Event & Get Invite Code</span>
              </span>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateEventPage;
