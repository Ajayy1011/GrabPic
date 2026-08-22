import React, { useState, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { photoApi } from '../api/client';
import {
  Upload,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  X,
  ArrowLeft,
  Eye,
  FolderPlus,
  FileImage
} from 'lucide-react';

const PhotoUploadPage = () => {
  const { eventId } = useParams();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const fileInputRef = useRef(null);
  const folderInputRef = useRef(null);

  const handleFileSelection = (files) => {
    const validFiles = Array.from(files).filter((file) =>
      ['image/jpeg', 'image/png', 'image/webp', 'image/jpg'].includes(file.type.toLowerCase())
    );

    if (validFiles.length === 0) {
      setError('Please select valid image files (JPG, PNG, WebP).');
      return;
    }

    setError('');
    const newItems = validFiles.map((file) => ({
      file,
      id: Math.random().toString(36).substring(2, 9),
      preview: URL.createObjectURL(file),
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(2), // MB
      status: 'queued', // queued, uploading, done, failed
    }));

    setSelectedFiles((prev) => [...prev, ...newItems]);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files);
    }
  };

  const removeFile = (id) => {
    setSelectedFiles((prev) => prev.filter((item) => item.id !== id));
  };

  const clearQueue = () => {
    selectedFiles.forEach((item) => URL.revokeObjectURL(item.preview));
    setSelectedFiles([]);
    setResults(null);
    setUploadProgress(0);
  };

  const handleUploadAndProcess = async () => {
    if (selectedFiles.length === 0) return;

    const formData = new FormData();
    selectedFiles.forEach((item) => {
      formData.append('photos', item.file);
    });

    try {
      setUploading(true);
      setError('');
      setUploadProgress(10);

      const res = await photoApi.uploadPhotos(eventId, formData, (progressEvent) => {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(Math.min(75, Math.max(10, Math.round(percent * 0.75))));
      });

      setUploadProgress(100);

      if (res.data.success) {
        setResults(res.data);
      }
    } catch (err) {
      console.error('Batch upload error:', err);
      setError(err.response?.data?.message || err.message || 'Something went wrong while uploading your photos.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="container" style={{ padding: '2.5rem 1.5rem 5rem', maxWidth: '880px' }}>
      {/* Back Button */}
      <div style={{ marginBottom: '1.5rem' }}>
        <Link to={`/events/${eventId}`} className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>
          <ArrowLeft size={15} /> Back to Event
        </Link>
      </div>

      {/* Header */}
      <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>
          Upload event photos
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1rem' }}>
          Add all the photos from your event. Attendees will find their photos automatically.
        </p>
      </div>

      {error && (
        <div className="alert alert-danger">
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <div>
            <div style={{ fontWeight: 600 }}>Upload Error</div>
            <div style={{ fontSize: '0.85rem' }}>{error}</div>
          </div>
        </div>
      )}

      {/* Batch Success Summary Banner */}
      {results && (
        <div className="card" style={{
          padding: '1.75rem',
          marginBottom: '2rem',
          background: 'var(--success-light)',
          borderColor: 'rgba(16, 185, 129, 0.3)'
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: 'var(--radius-md)',
                background: 'var(--bg-surface)',
                color: 'var(--success-text)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: 'var(--shadow-xs)'
              }}>
                <CheckCircle2 size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--success-text)' }}>
                  Photos processed successfully!
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                  {results.message || 'All faces have been indexed and attendees can now find their photos.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <Link to={`/events/${eventId}/gallery`} className="btn btn-sm btn-primary">
                <Eye size={14} /> View Gallery
              </Link>
              <button onClick={clearQueue} className="btn btn-sm btn-secondary">
                Upload More Photos
              </button>
            </div>
          </div>

          {/* Metric Chips */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: '0.75rem'
          }}>
            <div style={{ background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Total Photos</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--text-primary)' }}>{results.batch_summary?.total || 0}</div>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--success-text)' }}>Successful</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--success-text)' }}>{results.batch_summary?.successful || 0}</div>
            </div>
            <div style={{ background: 'var(--bg-surface)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid rgba(16, 185, 129, 0.2)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--danger-text)' }}>Failed</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--danger-text)' }}>{results.batch_summary?.failed || 0}</div>
            </div>
          </div>
        </div>
      )}

      {/* Main Upload Dropzone */}
      {!results && (
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className="dropzone"
          style={{ marginBottom: '2rem' }}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => handleFileSelection(e.target.files)}
            style={{ display: 'none' }}
          />

          <input
            ref={folderInputRef}
            type="file"
            webkitdirectory="true"
            directory="true"
            multiple
            onChange={(e) => handleFileSelection(e.target.files)}
            style={{ display: 'none' }}
          />

          <div style={{
            width: '56px',
            height: '56px',
            borderRadius: 'var(--radius-xl)',
            background: 'var(--brand-light)',
            color: 'var(--brand-primary)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: '1rem'
          }}>
            <Upload size={28} />
          </div>

          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
            Drop event photos here
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Choose individual photos or drop entire folders (JPG, PNG, WebP)
          </p>

          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="btn btn-primary btn-sm"
            >
              <FileImage size={15} /> Choose Photos
            </button>
            <button
              type="button"
              onClick={() => folderInputRef.current?.click()}
              className="btn btn-secondary btn-sm"
            >
              <FolderPlus size={15} /> Choose Folder
            </button>
          </div>
        </div>
      )}

      {/* Selected Photos Queue */}
      {selectedFiles.length > 0 && !results && (
        <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              {selectedFiles.length} photo{selectedFiles.length !== 1 ? 's' : ''} selected
            </h3>
            <button
              onClick={clearQueue}
              disabled={uploading}
              className="btn btn-ghost btn-sm"
              style={{ color: 'var(--text-muted)' }}
            >
              Clear all
            </button>
          </div>

          {/* Progress Bar when uploading */}
          {uploading && (
            <div style={{ marginBottom: '1.5rem', padding: '1rem', background: 'var(--bg-subtle)', borderRadius: 'var(--radius-lg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', marginBottom: '0.5rem' }}>
                <span style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
                  {uploadProgress < 75 ? 'Uploading photos...' : 'Finding faces in photos...'}
                </span>
                <span style={{ fontWeight: 700, color: 'var(--brand-primary)', fontFamily: 'var(--font-mono)' }}>
                  {uploadProgress}%
                </span>
              </div>
              <div style={{
                height: '8px',
                width: '100%',
                background: 'var(--border-color)',
                borderRadius: 'var(--radius-full)',
                overflow: 'hidden'
              }}>
                <div style={{
                  height: '100%',
                  width: `${uploadProgress}%`,
                  background: 'var(--brand-primary)',
                  transition: 'width 0.3s ease',
                  borderRadius: 'var(--radius-full)'
                }} />
              </div>
            </div>
          )}

          {/* Compact Photo Thumbnails Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(110px, 1fr))',
            gap: '0.75rem',
            maxHeight: '320px',
            overflowY: 'auto',
            paddingRight: '0.25rem',
            marginBottom: '1.5rem'
          }}>
            {selectedFiles.map((item) => (
              <div
                key={item.id}
                style={{
                  position: 'relative',
                  borderRadius: 'var(--radius-md)',
                  overflow: 'hidden',
                  background: 'var(--bg-subtle)',
                  border: '1px solid var(--border-color)',
                  aspectRatio: '1 / 1'
                }}
              >
                <img
                  src={item.preview}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
                {!uploading && (
                  <button
                    onClick={() => removeFile(item.id)}
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      width: '22px',
                      height: '22px',
                      borderRadius: '50%',
                      background: 'rgba(15, 23, 42, 0.75)',
                      border: 'none',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Remove photo"
                  >
                    <X size={12} />
                  </button>
                )}
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  insetInline: 0,
                  background: 'rgba(15, 23, 42, 0.75)',
                  padding: '3px 5px',
                  fontSize: '0.65rem',
                  color: '#ffffff',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis'
                }}>
                  {item.name}
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', paddingTop: '1rem', borderTop: '1px solid var(--border-color)' }}>
            <button
              onClick={handleUploadAndProcess}
              disabled={uploading}
              className="btn btn-lg btn-primary"
              style={{ minWidth: '220px' }}
            >
              {uploading ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{
                    width: '16px',
                    height: '16px',
                    border: '2px solid rgba(255,255,255,0.3)',
                    borderTopColor: '#ffffff',
                    borderRadius: '50%'
                  }} className="animate-spin" />
                  Processing Photos...
                </span>
              ) : (
                <span>Upload & Process {selectedFiles.length} Photos</span>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PhotoUploadPage;
