import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Camera, Image as ImageIcon, Users, Shield, ArrowRight, CheckCircle2, Sparkles, KeyRound } from 'lucide-react';

const LandingPage = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      {/* Hero Section */}
      <section style={{ padding: '5rem 0 4rem', textAlign: 'center' }}>
        <div className="container" style={{ maxWidth: '840px' }}>
          <div className="badge badge-primary" style={{ marginBottom: '1.25rem', padding: '0.35rem 0.85rem' }}>
            Smart Event Photography
          </div>

          <h1 style={{
            fontSize: 'clamp(2.25rem, 5vw, 3.75rem)',
            fontWeight: 800,
            lineHeight: 1.15,
            letterSpacing: '-0.03em',
            color: 'var(--text-primary)',
            marginBottom: '1.25rem'
          }}>
            Find every photo you're in — <br />
            <span style={{ color: 'var(--brand-primary)' }}>using just one selfie.</span>
          </h1>

          <p style={{
            fontSize: 'clamp(1.05rem, 2vw, 1.2rem)',
            color: 'var(--text-muted)',
            lineHeight: 1.6,
            marginBottom: '2.25rem',
            maxWidth: '680px',
            marginInline: 'auto'
          }}>
            College fests, conferences, weddings, and meetups generate thousands of photos. Stop scrolling endlessly. Upload a selfie once and GrabPic delivers your personal photo collection instantly.
          </p>

          <div style={{ display: 'flex', gap: '0.875rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to={isAuthenticated ? "/dashboard" : "/register"}
              className="btn btn-lg btn-primary"
              style={{ gap: '0.5rem' }}
            >
              <span>{isAuthenticated ? "Go to Dashboard" : "Get Started Free"}</span>
              <ArrowRight size={17} />
            </Link>
            <Link
              to={isAuthenticated ? "/create-event" : "/login"}
              className="btn btn-lg btn-secondary"
            >
              <span>{isAuthenticated ? "Host an Event" : "Sign In"}</span>
            </Link>
          </div>

          {/* 3-Step Human Visual Flow */}
          <div style={{ marginTop: '4rem' }}>
            <div className="card" style={{ padding: '2rem 1.5rem', borderRadius: 'var(--radius-2xl)' }}>
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: '1.5rem',
                textAlign: 'left'
              }}>
                <div style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', background: 'var(--bg-subtle)' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--brand-light)',
                    color: 'var(--brand-primary)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    marginBottom: '0.875rem'
                  }}>
                    1
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                    Add your selfie
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Upload one clear photo of yourself. We use it to identify you in event photo albums.
                  </p>
                </div>

                <div style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', background: 'var(--bg-subtle)' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--warning-light)',
                    color: 'var(--warning-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    marginBottom: '0.875rem'
                  }}>
                    2
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                    Join your event
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Enter the 8-character invite code provided by your event organizer.
                  </p>
                </div>

                <div style={{ padding: '1rem', borderRadius: 'var(--radius-lg)', background: 'var(--bg-subtle)' }}>
                  <div style={{
                    width: '36px',
                    height: '36px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--success-light)',
                    color: 'var(--success-text)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '0.9375rem',
                    marginBottom: '0.875rem'
                  }}>
                    3
                  </div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '0.35rem', color: 'var(--text-primary)' }}>
                    Get your photos
                  </h3>
                  <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
                    Instantly browse and download high-resolution photos where you appear.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section style={{ padding: '4rem 0', borderTop: '1px solid var(--border-color)', background: 'var(--bg-surface)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
              Designed for memorable events
            </h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '1.05rem' }}>
              Simple for attendees, powerful for organizers.
            </p>
          </div>

          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
            gap: '1.5rem'
          }}>
            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--brand-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--brand-primary)',
                marginBottom: '1rem'
              }}>
                <Camera size={22} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                Invisible Face Recognition
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Advanced facial matching accurately identifies attendees even in group shots, varied lighting, and crowded venue photos.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--success-light)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--success-text)',
                marginBottom: '1rem'
              }}>
                <ImageIcon size={22} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                Instant Personal Galleries
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Attendees get their own curated photo album in seconds, with seamless one-click high-resolution downloads.
              </p>
            </div>

            <div className="card" style={{ padding: '1.75rem' }}>
              <div style={{
                width: '44px',
                height: '44px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-secondary)',
                marginBottom: '1rem'
              }}>
                <Shield size={22} />
              </div>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.4rem', color: 'var(--text-primary)' }}>
                Private & Secure
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
                Photos are accessible only to authorized event participants with an invite code. Your data remains protected.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Footer Banner */}
      <section style={{ padding: '4rem 0 5rem' }}>
        <div className="container">
          <div className="card" style={{
            padding: '3rem 2rem',
            textAlign: 'center',
            background: 'var(--brand-primary)',
            color: '#ffffff',
            borderRadius: 'var(--radius-2xl)',
            border: 'none',
            boxShadow: 'var(--shadow-lg)'
          }}>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.75rem' }}>
              Ready to find your event memories?
            </h2>
            <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '1.05rem', marginBottom: '1.75rem', maxWidth: '540px', marginInline: 'auto' }}>
              Create your free account, add your selfie, and view your personal photos in seconds.
            </p>
            <Link to="/register" className="btn btn-lg btn-secondary" style={{ color: 'var(--brand-primary)', fontWeight: 700 }}>
              Create Free Account
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;
