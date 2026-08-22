import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { galleryApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import {
  Download,
  Sliders,
  X,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Camera,
  ArrowLeft,
  CheckCircle2,
  Image as ImageIcon
} from 'lucide-react';

const PersonalGalleryPage = () => {
  const { eventId } = useParams();
  const { user } = useAuth();
  const [photos, setPhotos] = useState([]);
  const [event, setEvent] = useState(null);
  const [matchSummary, setMatchSummary] = useState(null);
  const [threshold, setThreshold] = useState(0.50);
  const [loading, setLoading] = useState(true);
  const [requiresSelfie, setRequiresSelfie] = useState(false);
  const [error, setError] = useState('');
  
  // Lightbox Modal State
  const [activePhotoIndex, setActivePhotoIndex] = useState(null);

  useEffect(() => {
    fetchPersonalGallery(threshold);
  }, [eventId]);

  const fetchPersonalGallery = async (targetThreshold) => {
    try {
      setLoading(true);
      setError('');
      setRequiresSelfie(false);

      const res = await galleryApi.getPersonalGallery(eventId, targetThreshold);
      if (res.data.success) {
        setEvent(res.data.event);
        setPhotos(res.data.photos || []);
        setMatchSummary(res.data.match_summary || null);
      }
    } catch (err) {
      if (err.response?.data?.requires_selfie || err.response?.data?.message?.includes('reference selfie')) {
        setRequiresSelfie(true);
      } else {
        setError(err.response?.data?.message || err.message || 'Failed to retrieve personal gallery.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleThresholdChange = (e) => {
    const val = parseFloat(e.target.value);
    setThreshold(val);
  };

  const applyNewThreshold = () => {
    fetchPersonalGallery(threshold);
  };

  // Keyboard navigation for lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (activePhotoIndex === null) return;
      if (e.key === 'Escape') setActivePhotoIndex(null);
      if (e.key === 'ArrowRight') nextPhoto();
      if (e.key === 'ArrowLeft') prevPhoto();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activePhotoIndex, photos]);

  const nextPhoto = () => {
    if (activePhotoIndex !== null && activePhotoIndex < photos.length - 1) {
      setActivePhotoIndex(activePhotoIndex + 1);
    }
  };

  const prevPhoto = () => {
    if (activePhotoIndex !== null && activePhotoIndex > 0) {
      setActivePhotoIndex(activePhotoIndex - 1);
    }
  };

  const downloadPhoto = (url, filename) => {
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'event_photo.jpg';
    a.target = '_blank';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Missing reference selfie screen
  if (requiresSelfie) {
    return (
      <div className="container" style={{ padding: '4rem 1.5rem', maxWidth: '540px', textAlign: 'center' }}>
        <div className="card" style={{ padding: '3rem 2rem' }}>
          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-xl)',
            background: 'var(--brand-light)',
            color: 'var(--brand-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1.25rem'
          }}>
            <Camera size={28} />
          </div>
          <h2 style={{ fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem' }}>
            Add your selfie first
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem', marginBottom: '1.75rem', lineHeight: 1.5 }}>
            To find your photos from this event, GrabPic needs one clear photo of you to match with event photographs.
          </p>
          <Link to="/reference-face" className="btn btn-lg btn-primary">
            <span>Add Your Selfie</span>
          </Link>
        </div>
      </div>
    );
  }

  const activePhoto = activePhotoIndex !== null ? photos[activePhotoIndex] : null;

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem' }}>
      {/* Top Navigation */}
      <div style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link to={`/events/${eventId}`} className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
          <ArrowLeft size={15} /> Back to Event
        </Link>
      </div>

      {/* Gallery Header Card */}
      <div className="card" style={{ padding: '1.75rem 2rem', marginBottom: '2rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1.5rem' }}>
          <div>
            <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: '0.25rem', fontWeight: 600 }}>
              {event?.title || 'Event Gallery'}
            </div>
            <h1 style={{ fontSize: '1.875rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.25rem', letterSpacing: '-0.02em' }}>
              Your photos
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              {photos.length} {photos.length === 1 ? 'photo' : 'photos'} found where you appear
            </p>
          </div>

          {/* Match Sensitivity Slider */}
          <div style={{
            background: 'var(--bg-subtle)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-lg)',
            padding: '0.875rem 1.25rem',
            minWidth: '260px',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.4rem'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
              <span style={{ color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem', fontWeight: 600 }}>
                <Sliders size={13} /> Sensitivity
              </span>
              <span style={{ fontWeight: 700, color: 'var(--brand-primary)', fontFamily: 'var(--font-mono)' }}>
                {Math.round(threshold * 100)}%
              </span>
            </div>
            <input
              type="range"
              min="0.30"
              max="0.80"
              step="0.05"
              value={threshold}
              onChange={handleThresholdChange}
              onMouseUp={applyNewThreshold}
              onTouchEnd={applyNewThreshold}
              style={{ width: '100%', accentColor: 'var(--brand-primary)', cursor: 'pointer' }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
              <span>More photos</span>
              <span>Exact matches</span>
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Main Photo Gallery */}
      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '6rem 0', gap: '1rem' }}>
          <div style={{
            width: '32px',
            height: '32px',
            border: '3px solid var(--border-color)',
            borderTopColor: 'var(--brand-primary)',
            borderRadius: '50%'
          }} className="animate-spin" />
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
            Finding your photos...
          </p>
        </div>
      ) : photos.length === 0 ? (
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
            <ImageIcon size={28} />
          </div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
            No matching photos found yet
          </h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '440px', marginInline: 'auto', marginBottom: '1.5rem', fontSize: '0.9rem', lineHeight: 1.5 }}>
            We checked the uploaded event photos, but didn't find any clear matches. You can try adjusting the sensitivity slider above or checking with the organizer.
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              onClick={() => {
                setThreshold(0.40);
                fetchPersonalGallery(0.40);
              }}
              className="btn btn-secondary btn-sm"
            >
              Try Lower Sensitivity (40%)
            </button>
            <Link to="/reference-face" className="btn btn-primary btn-sm">
              Update Your Selfie
            </Link>
          </div>
        </div>
      ) : (
        <div className="photo-grid">
          {photos.map((photo, index) => (
            <div
              key={photo.photo_id}
              className="photo-card"
              onClick={() => setActivePhotoIndex(index)}
            >
              <img src={photo.image_url} alt={`Photo ${index + 1}`} loading="lazy" />
              <div className="photo-overlay">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-success" style={{ fontSize: '0.75rem', padding: '0.2rem 0.5rem' }}>
                    <CheckCircle2 size={12} /> {Math.round(photo.similarity_score * 100)}% match
                  </span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      downloadPhoto(photo.image_url, `event_photo_${index + 1}.jpg`);
                    }}
                    className="btn btn-sm btn-secondary"
                    style={{ padding: '0.3rem 0.5rem', background: 'rgba(255, 255, 255, 0.95)' }}
                    title="Download high-resolution photo"
                  >
                    <Download size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox Modal */}
      {activePhoto && (
        <div className="lightbox-backdrop" onClick={() => setActivePhotoIndex(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            {/* Top Toolbar */}
            <div style={{
              width: '100%',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '0.875rem',
              color: '#ffffff'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <span className="badge badge-success">
                  <CheckCircle2 size={12} /> {Math.round(activePhoto.similarity_score * 100)}% match
                </span>
                <span style={{ fontSize: '0.8125rem', color: 'rgba(255, 255, 255, 0.7)' }}>
                  {activePhotoIndex + 1} of {photos.length}
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => downloadPhoto(activePhoto.image_url, `event_photo_${activePhotoIndex + 1}.jpg`)}
                  className="btn btn-sm btn-primary"
                  style={{ gap: '0.35rem' }}
                >
                  <Download size={14} />
                  <span>Download</span>
                </button>
                <button
                  onClick={() => setActivePhotoIndex(null)}
                  className="btn btn-sm btn-secondary"
                  style={{ padding: '0.4rem 0.6rem', background: 'rgba(255, 255, 255, 0.2)', color: '#ffffff', borderColor: 'transparent' }}
                  title="Close viewer"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {/* Main Lightbox Image with Nav Arrows */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {activePhotoIndex > 0 && (
                <button
                  onClick={prevPhoto}
                  style={{
                    position: 'absolute',
                    left: '-3.5rem',
                    background: 'rgba(15, 23, 42, 0.75)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  title="Previous photo (Left Arrow)"
                >
                  <ChevronLeft size={22} />
                </button>
              )}

              <img
                src={activePhoto.image_url}
                alt="Enlarged photo view"
                className="lightbox-image"
              />

              {activePhotoIndex < photos.length - 1 && (
                <button
                  onClick={nextPhoto}
                  style={{
                    position: 'absolute',
                    right: '-3.5rem',
                    background: 'rgba(15, 23, 42, 0.75)',
                    border: '1px solid rgba(255, 255, 255, 0.2)',
                    color: '#ffffff',
                    width: '40px',
                    height: '40px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease'
                  }}
                  title="Next photo (Right Arrow)"
                >
                  <ChevronRight size={22} />
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalGalleryPage;
