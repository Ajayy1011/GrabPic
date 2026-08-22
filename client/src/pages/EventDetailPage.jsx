import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { eventApi, photoApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Calendar,
  MapPin,
  Users,
  Image as ImageIcon,
  Upload,
  Copy,
  Check,
  AlertCircle,
  ArrowLeft,
  ChevronRight
} from 'lucide-react';

const EventDetailPage = () => {
  const { eventId } = useParams();
  const { user } = useAuth();
  const [event, setEvent] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(false);
  const [error, setError] = useState('');

  const navigate = useNavigate();

  useEffect(() => {
    fetchEventDetails();
  }, [eventId]);

  const fetchEventDetails = async () => {
    try {
      setLoading(true);
      const [eventRes, photoRes] = await Promise.all([
        eventApi.getEventById(eventId),
        photoApi.getEventPhotos(eventId, { limit: 12 }),
      ]);

      if (eventRes.data.success) {
        setEvent(eventRes.data.event);
      }
      if (photoRes.data.success) {
        setPhotos(photoRes.data.photos || []);
        setStats(photoRes.data.stats || null);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load event details.');
    } finally {
      setLoading(false);
    }
  };

  const copyCode = () => {
    if (event?.invite_code) {
      navigator.clipboard.writeText(event.invite_code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '6rem 0' }}>
        <div style={{
          width: '32px',
          height: '32px',
          border: '3px solid var(--border-color)',
          borderTopColor: 'var(--brand-primary)',
          borderRadius: '50%'
        }} className="animate-spin" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="container" style={{ padding: '3rem 1.5rem', textAlign: 'center' }}>
        <div className="alert alert-danger" style={{ display: 'inline-flex' }}>
          <AlertCircle size={18} />
          <span>{error || 'Event not found.'}</span>
        </div>
        <div style={{ marginTop: '1rem' }}>
          <Link to="/dashboard" className="btn btn-secondary">
            <ArrowLeft size={16} /> Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* Top Back Nav */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to="/dashboard" className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
      </div>

      {/* Main Header Card */}
      <div className="card" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1.5rem',
          marginBottom: '1.5rem'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.5rem' }}>
              <span className={`badge ${event.is_organizer ? 'badge-primary' : 'badge-neutral'}`}>
                {event.is_organizer ? 'You are Organizer' : 'Participant'}
              </span>
              <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                Organized by {event.organizer_name}
              </span>
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.35rem', letterSpacing: '-0.02em' }}>
              {event.title}
            </h1>

            {event.description && (
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', maxWidth: '640px', lineHeight: 1.5 }}>
                {event.description}
              </p>
            )}
          </div>

          {/* Share Invite Code Box */}
          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '1rem 1.25rem',
            textAlign: 'center',
            minWidth: '220px'
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '0.35rem', fontWeight: 600 }}>
              Invite Code
            </div>
            <div style={{
              fontSize: '1.5rem',
              fontWeight: 800,
              fontFamily: 'var(--font-mono)',
              color: 'var(--brand-primary)',
              letterSpacing: '0.1em',
              marginBottom: '0.5rem'
            }}>
              {event.invite_code}
            </div>
            <button
              onClick={copyCode}
              className="btn btn-sm btn-secondary"
              style={{ width: '100%', gap: '0.35rem', fontSize: '0.8125rem' }}
            >
              {copiedCode ? <Check size={14} color="var(--success)" /> : <Copy size={14} />}
              <span>{copiedCode ? 'Copied to clipboard' : 'Copy Code'}</span>
            </button>
          </div>
        </div>

        {/* Event Stats / Info Bar */}
        <div style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1.5rem',
          paddingTop: '1.25rem',
          borderTop: '1px solid var(--border-color)',
          color: 'var(--text-muted)',
          fontSize: '0.875rem'
        }}>
          {event.date && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={15} />
              <span>{new Date(event.date).toLocaleDateString(undefined, { dateStyle: 'long' })}</span>
            </div>
          )}
          {event.location && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <MapPin size={15} />
              <span>{event.location}</span>
            </div>
          )}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <ImageIcon size={15} />
            <span>{stats?.total ?? event.total_photos ?? 0} total photos</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <Users size={15} />
            <span>{event.total_participants ?? 0} participants</span>
          </div>
        </div>
      </div>

      {/* Primary Actions Bar */}
      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '2.5rem' }}>
        <Link
          to={`/events/${eventId}/gallery`}
          className="btn btn-lg btn-primary"
          style={{ gap: '0.5rem' }}
        >
          <span>View My Photos</span>
          <ChevronRight size={18} />
        </Link>

        {event.is_organizer && (
          <Link
            to={`/events/${eventId}/upload`}
            className="btn btn-lg btn-secondary"
            style={{ gap: '0.5rem' }}
          >
            <Upload size={18} />
            <span>Upload Event Photos</span>
          </Link>
        )}
      </div>

      {/* Recent Uploads Section */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
            Recent event photos ({photos.length})
          </h2>
          {event.is_organizer && photos.length > 0 && (
            <Link to={`/events/${eventId}/upload`} className="btn btn-sm btn-secondary">
              <Upload size={14} /> Add More Photos
            </Link>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '3.5rem 1.5rem' }}>
            <div style={{
              width: '48px',
              height: '48px',
              borderRadius: 'var(--radius-lg)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              <ImageIcon size={24} />
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              No photos uploaded yet
            </h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '1.25rem', maxWidth: '400px', marginInline: 'auto' }}>
              {event.is_organizer
                ? 'Upload your event photos in bulk so participants can find themselves.'
                : 'The event organizer has not uploaded any photos yet.'}
            </p>
            {event.is_organizer && (
              <Link to={`/events/${eventId}/upload`} className="btn btn-primary btn-sm">
                <Upload size={14} /> Upload Photos
              </Link>
            )}
          </div>
        ) : (
          <div className="photo-grid">
            {photos.map((photo) => (
              <div key={photo.id} className="photo-card">
                <img src={photo.image_url} alt="Event photo preview" loading="lazy" />
                <div className="photo-overlay">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#ffffff' }}>
                    <span className="badge" style={{ background: 'rgba(15, 23, 42, 0.8)', color: '#ffffff' }}>
                      {photo.faces_detected} face{photo.faces_detected !== 1 ? 's' : ''} found
                    </span>
                    <span style={{ fontSize: '0.75rem', opacity: 0.85 }}>
                      {new Date(photo.uploaded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventDetailPage;
