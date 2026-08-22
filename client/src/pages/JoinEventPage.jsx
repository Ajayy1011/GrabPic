import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { eventApi } from '../api/client';
import { KeyRound, ArrowRight, AlertCircle } from 'lucide-react';

const JoinEventPage = () => {
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleJoin = async (e) => {
    e.preventDefault();
    if (!inviteCode.trim()) {
      setError('Please enter an event invite code.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const res = await eventApi.joinEvent({ inviteCode: inviteCode.trim() });
      if (res.data.success && res.data.event) {
        navigate(`/events/${res.data.event.id}/gallery`);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Invalid invite code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3.5rem 1.5rem 5rem', maxWidth: '480px' }}>
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
          Join an event
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          Enter the code shared by your event organizer.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      <div className="card" style={{ padding: '2.25rem 2rem' }}>
        <form onSubmit={handleJoin}>
          <div className="form-group">
            <label className="form-label" style={{ textAlign: 'center', marginBottom: '0.75rem' }}>
              8-Character Invite Code
            </label>
            <input
              type="text"
              className="form-input"
              placeholder="7A8B9C0D"
              value={inviteCode}
              onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '1.4rem',
                letterSpacing: '0.15em',
                textAlign: 'center',
                textTransform: 'uppercase',
                padding: '0.85rem 1rem',
                fontWeight: 700
              }}
              maxLength={12}
              required
            />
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
                Joining Event...
              </span>
            ) : (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <KeyRound size={17} />
                <span>Join Event</span>
                <ArrowRight size={15} />
              </span>
            )}
          </button>
        </form>

        <p style={{
          marginTop: '1.5rem',
          textAlign: 'center',
          fontSize: '0.8125rem',
          color: 'var(--text-muted)',
          lineHeight: 1.5
        }}>
          Once you join, GrabPic can show you the photos you're in.
        </p>
      </div>
    </div>
  );
};

export default JoinEventPage;
