import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { eventApi } from '../api/client';
import {
  Calendar,
  MapPin,
  Users,
  Image as ImageIcon,
  Plus,
  KeyRound,
  ArrowRight,
  Copy,
  Check,
  Upload,
  Camera,
  FolderPlus
} from 'lucide-react';

const DashboardPage = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copiedCode, setCopiedCode] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all', 'organized', 'joined'

  const navigate = useNavigate();

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      setLoading(true);
      const res = await eventApi.getUserEvents();
      if (res.data.success) {
        setEvents(res.data.events || []);
      }
    } catch (err) {
      console.error('Error fetching events:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyInviteCode = (code, e) => {
    e.stopPropagation();
    e.preventDefault();
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const filteredEvents = events.filter((ev) => {
    if (filter === 'organized') return ev.is_organizer;
    if (filter === 'joined') return !ev.is_organizer;
    return true;
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* Top Header & Greeting */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '1.25rem'
        }}>
          <div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
              {getGreeting()}, {user?.name?.split(' ')[0] || 'there'}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
              Your memories from every event, in one place.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            <Link to="/join-event" className="btn btn-secondary">
              <KeyRound size={16} />
              <span>Join event</span>
            </Link>
            <Link to="/create-event" className="btn btn-primary">
              <Plus size={16} />
              <span>Create event</span>
            </Link>
          </div>
        </div>

        {/* Soft Selfie Reminder if not enrolled */}
        {!user?.has_reference_face && (
          <div className="card" style={{
            marginTop: '1.5rem',
            padding: '1.25rem 1.5rem',
            background: 'var(--brand-light)',
            borderColor: 'rgba(79, 70, 229, 0.2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1rem'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface)',
                color: 'var(--brand-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-xs)'
              }}>
                <Camera size={20} />
              </div>
              <div>
                <h4 style={{ fontWeight: 700, fontSize: '0.9375rem', color: 'var(--brand-primary)', marginBottom: '0.15rem' }}>
                  Add your selfie to find your photos
                </h4>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  GrabPic needs one clear photo of you to deliver your personal photos across all events.
                </p>
              </div>
            </div>

            <Link to="/reference-face" className="btn btn-sm btn-primary">
              <span>Add Selfie Now</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        )}
      </div>

      {/* Events Section */}
      <div>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          marginBottom: '1.5rem'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              Your events
            </h2>
          </div>

          <div className="tab-group">
            <button
              onClick={() => setFilter('all')}
              className={`tab-btn ${filter === 'all' ? 'active' : ''}`}
            >
              All ({events.length})
            </button>
            <button
              onClick={() => setFilter('organized')}
              className={`tab-btn ${filter === 'organized' ? 'active' : ''}`}
            >
              Organized ({events.filter((e) => e.is_organizer).length})
            </button>
            <button
              onClick={() => setFilter('joined')}
              className={`tab-btn ${filter === 'joined' ? 'active' : ''}`}
            >
              Joined ({events.filter((e) => !e.is_organizer).length})
            </button>
          </div>
        </div>

        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '5rem 0' }}>
            <div style={{
              width: '32px',
              height: '32px',
              border: '3px solid var(--border-color)',
              borderTopColor: 'var(--brand-primary)',
              borderRadius: '50%'
            }} className="animate-spin" />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-xl)',
              background: 'var(--bg-subtle)',
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '1rem'
            }}>
              <Calendar size={28} />
            </div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
              No events found
            </h3>
            <p style={{ color: 'var(--text-muted)', marginBottom: '1.5rem', maxWidth: '380px', marginInline: 'auto', fontSize: '0.9rem' }}>
              {filter === 'organized'
                ? "You haven't created any events yet. Create one to upload and share photos."
                : filter === 'joined'
                ? "You haven't joined any events yet. Enter an invite code from your organizer."
                : "You haven't created or joined any events yet. Get started below!"}
            </p>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
              <Link to="/join-event" className="btn btn-secondary btn-sm">
                <KeyRound size={15} /> Join with Code
              </Link>
              <Link to="/create-event" className="btn btn-primary btn-sm">
                <Plus size={15} /> Create an Event
              </Link>
            </div>
          </div>
        ) : (
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
            gap: '1.5rem'
          }}>
            {filteredEvents.map((event) => (
              <div key={event.id} className="album-card">
                {/* Album Cover Photo */}
                <div className="album-cover">
                  {event.cover_image_url ? (
                    <img src={event.cover_image_url} alt={event.title} loading="lazy" />
                  ) : (
                    <div className="album-cover-placeholder">
                      <ImageIcon size={32} />
                      <span style={{ fontSize: '0.8125rem', fontWeight: 500 }}>No photos yet</span>
                    </div>
                  )}

                  {/* Photo Count Badge */}
                  <div className="album-photo-count">
                    <ImageIcon size={13} />
                    <span>{event.photo_count || 0} photos</span>
                  </div>

                  {/* Organizer / Participant Role Badge */}
                  <div style={{ position: 'absolute', top: '0.75rem', left: '0.75rem' }}>
                    <span className={`badge ${event.is_organizer ? 'badge-primary' : 'badge-neutral'}`}>
                      {event.is_organizer ? 'Organizer' : 'Joined'}
                    </span>
                  </div>
                </div>

                {/* Album Content */}
                <div className="album-body">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <h3 style={{
                      fontSize: '1.15rem',
                      fontWeight: 700,
                      color: 'var(--text-primary)',
                      lineHeight: 1.3
                    }}>
                      {event.title}
                    </h3>

                    {/* Invite Code Button */}
                    <button
                      onClick={(e) => copyInviteCode(event.invite_code, e)}
                      className="btn btn-ghost btn-sm"
                      style={{
                        padding: '0.2rem 0.5rem',
                        fontSize: '0.75rem',
                        fontFamily: 'var(--font-mono)',
                        background: 'var(--bg-subtle)',
                        color: 'var(--text-secondary)'
                      }}
                      title="Click to copy invite code"
                    >
                      {copiedCode === event.invite_code ? <Check size={12} color="#10b981" /> : <Copy size={12} />}
                      <span>{event.invite_code}</span>
                    </button>
                  </div>

                  {event.description && (
                    <p style={{
                      color: 'var(--text-muted)',
                      fontSize: '0.85rem',
                      marginBottom: '0.875rem',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.4
                    }}>
                      {event.description}
                    </p>
                  )}

                  {/* Metadata: Date, Location, Attendees */}
                  <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.875rem',
                    fontSize: '0.8125rem',
                    color: 'var(--text-muted)',
                    marginBottom: '1.25rem',
                    marginTop: 'auto'
                  }}>
                    {event.date && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <Calendar size={14} />
                        <span>{new Date(event.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                      </div>
                    )}
                    {event.location && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <MapPin size={14} />
                        <span>{event.location}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      <Users size={14} />
                      <span>{event.participant_count || 0} people</span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div style={{
                    display: 'flex',
                    gap: '0.5rem',
                    paddingTop: '0.875rem',
                    borderTop: '1px solid var(--border-color)'
                  }}>
                    <Link
                      to={`/events/${event.id}/gallery`}
                      className="btn btn-sm btn-primary"
                      style={{ flex: 1 }}
                    >
                      <span>View my photos</span>
                    </Link>

                    {event.is_organizer && (
                      <Link
                        to={`/events/${event.id}/upload`}
                        className="btn btn-sm btn-secondary"
                        title="Upload event photos"
                      >
                        <Upload size={14} />
                      </Link>
                    )}

                    <Link
                      to={`/events/${event.id}`}
                      className="btn btn-sm btn-secondary"
                      title="Event overview"
                    >
                      <ArrowRight size={14} />
                    </Link>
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

export default DashboardPage;
