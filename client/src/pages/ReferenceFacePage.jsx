import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { userFaceApi } from '../api/client';
import {
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Video,
  ArrowRight,
  User,
  Check
} from 'lucide-react';

const ReferenceFacePage = () => {
  const { user, refreshUser } = useAuth();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successResult, setSuccessResult] = useState(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [currentFace, setCurrentFace] = useState(null);

  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);
  const streamRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchCurrentFace();
    return () => {
      stopCamera();
    };
  }, []);

  const fetchCurrentFace = async () => {
    try {
      const res = await userFaceApi.getReferenceFace();
      if (res.data.success && res.data.has_reference_face) {
        setCurrentFace(res.data.reference_face);
      }
    } catch (err) {
      console.error('Error fetching reference face:', err);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      stopCamera();
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setSuccessResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      stopCamera();
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError('');
      setSuccessResult(null);
    }
  };

  // Webcam Controls
  const startCamera = async () => {
    setError('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setSuccessResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480, facingMode: 'user' },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setIsCameraActive(true);
    } catch (err) {
      console.error('Webcam access error:', err);
      setError('Could not access camera. Please allow camera permissions or choose a photo file.');
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(blob));
        stopCamera();
      }
    }, 'image/jpeg', 0.95);
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError('Please choose or take a photo first.');
      return;
    }

    const formData = new FormData();
    formData.append('selfie', selectedFile);

    try {
      setLoading(true);
      setError('');
      setSuccessResult(null);

      const res = await userFaceApi.uploadReferenceFace(formData);
      if (res.data.success) {
        setSuccessResult(res.data.reference_face);
        await refreshUser();
        await fetchCurrentFace();
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'We could not detect a clear face in this photo. Please try another photo.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem 5rem', maxWidth: '680px' }}>
      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
          Your selfie
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem', maxWidth: '520px', marginInline: 'auto' }}>
          GrabPic uses one clear photo of you to find your photos across all events you join.
        </p>
      </div>

      {/* Guidelines Card */}
      <div className="card" style={{ padding: '1.25rem 1.5rem', marginBottom: '1.75rem', background: 'var(--bg-surface)' }}>
        <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '0.65rem' }}>
          Photo guidelines:
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '0.75rem', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓</span>
            <span>One person in frame</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓</span>
            <span>Face clearly visible</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ color: 'var(--success)', fontWeight: 700 }}>✓</span>
            <span>Good natural lighting</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>{error}</span>
        </div>
      )}

      {successResult && (
        <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.75rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <CheckCircle2 size={20} style={{ flexShrink: 0 }} />
            <div>
              <div style={{ fontWeight: 600 }}>Your selfie is saved!</div>
              <div style={{ fontSize: '0.85rem' }}>You can now view your photos in any event you join.</div>
            </div>
          </div>
          <button
            onClick={() => navigate('/dashboard')}
            className="btn btn-sm btn-primary"
            style={{ marginLeft: 'auto' }}
          >
            <span>Go to Dashboard</span>
            <ArrowRight size={14} />
          </button>
        </div>
      )}

      {/* Main Upload Box */}
      <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
        {/* Active Webcam View */}
        {isCameraActive ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              position: 'relative',
              width: '100%',
              maxWidth: '400px',
              aspectRatio: '4 / 3',
              borderRadius: 'var(--radius-xl)',
              overflow: 'hidden',
              background: '#000'
            }}>
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '160px',
                height: '210px',
                border: '2px dashed rgba(255, 255, 255, 0.7)',
                borderRadius: '50%',
                pointerEvents: 'none'
              }} />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={captureSnapshot} className="btn btn-primary">
                <Camera size={16} /> Take Photo
              </button>
              <button onClick={stopCamera} className="btn btn-secondary">
                Cancel
              </button>
            </div>
          </div>
        ) : previewUrl ? (
          /* Preview Selected Photo */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.25rem' }}>
            <div style={{
              width: '200px',
              height: '200px',
              borderRadius: 'var(--radius-2xl)',
              overflow: 'hidden',
              border: '3px solid var(--brand-primary)',
              boxShadow: 'var(--shadow-md)'
            }}>
              <img
                src={previewUrl}
                alt="Selected selfie preview"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', justifyContent: 'center' }}>
              <button
                onClick={() => {
                  setSelectedFile(null);
                  setPreviewUrl(null);
                }}
                className="btn btn-secondary btn-sm"
              >
                Choose another photo
              </button>
              <button
                onClick={handleUpload}
                disabled={loading}
                className="btn btn-primary"
                style={{ minWidth: '160px' }}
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
                    Saving photo...
                  </span>
                ) : (
                  <span>Save This Selfie</span>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* Dropzone */
          <div>
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="dropzone"
              style={{ marginBottom: '1.5rem', padding: '2.5rem 1.5rem' }}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                style={{ display: 'none' }}
              />

              <div style={{
                width: '52px',
                height: '52px',
                borderRadius: 'var(--radius-xl)',
                background: 'var(--brand-light)',
                color: 'var(--brand-primary)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '1rem'
              }}>
                <Upload size={24} />
              </div>

              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.25rem' }}>
                Upload a clear photo
              </h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                JPG, PNG or WebP up to 20MB
              </p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-primary btn-sm"
              >
                <Upload size={15} /> Choose Photo
              </button>
              <button
                type="button"
                onClick={startCamera}
                className="btn btn-secondary btn-sm"
              >
                <Video size={15} /> Use Camera
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Currently Saved Selfie Card */}
      {currentFace && !previewUrl && (
        <div className="card" style={{ marginTop: '2rem', padding: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={16} color="var(--success)" />
              <h3 style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                Your current selfie
              </h3>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
              Saved {new Date(currentFace.created_at).toLocaleDateString()}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
            <img
              src={currentFace.image_url}
              alt="Saved selfie"
              style={{
                width: '64px',
                height: '64px',
                borderRadius: 'var(--radius-lg)',
                objectFit: 'cover',
                border: '1px solid var(--border-color)'
              }}
            />
            <div>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
                This photo is active. You can update it anytime if your hairstyle or appearance changes.
              </p>
              <button
                onClick={() => fileInputRef.current?.click()}
                className="btn btn-sm btn-secondary"
                style={{ fontSize: '0.8125rem' }}
              >
                <RefreshCw size={13} /> Change Selfie
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Hidden canvas for webcam snapshot */}
      <canvas ref={canvasRef} style={{ display: 'none' }} />
    </div>
  );
};

export default ReferenceFacePage;
