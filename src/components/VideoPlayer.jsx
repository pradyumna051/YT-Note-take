import React, { useState, useRef } from 'react';
import { Upload, Link, Play } from 'lucide-react';

const VideoPlayer = ({ videoSource, setVideoSource }) => {
    const [urlInput, setUrlInput] = useState('');
    const fileInputRef = useRef(null);

    const handleUrlSubmit = (e) => {
        e.preventDefault();
        if (!urlInput) return;

        // Simple extraction of YouTube ID
        let videoId = '';
        if (urlInput.includes('youtube.com/watch?v=')) {
            videoId = urlInput.split('v=')[1].split('&')[0];
        } else if (urlInput.includes('youtu.be/')) {
            videoId = urlInput.split('youtu.be/')[1].split('?')[0];
        }

        if (videoId) {
            setVideoSource({ type: 'youtube', src: videoId });
        } else {
            alert('Invalid YouTube URL');
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const url = URL.createObjectURL(file);
            setVideoSource({ type: 'local', src: url });
        }
    };

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', padding: '1rem' }}>
            {/* Controls */}
            <div className="glass-panel" style={{ padding: '1rem', borderRadius: '1rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
                <form onSubmit={handleUrlSubmit} style={{ flex: 1, display: 'flex', gap: '0.5rem' }}>
                    <div style={{ position: 'relative', flex: 1 }}>
                        <Link size={16} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                        <input
                            type="text"
                            className="input-field"
                            style={{ paddingLeft: '2.5rem' }}
                            placeholder="Paste YouTube URL..."
                            value={urlInput}
                            onChange={(e) => setUrlInput(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-primary">
                        <Play size={16} />
                    </button>
                </form>

                <div style={{ width: '1px', height: '24px', backgroundColor: 'var(--border-color)' }} />

                <button
                    className="btn-primary"
                    style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
                    onClick={() => fileInputRef.current?.click()}
                >
                    <Upload size={16} style={{ marginRight: '0.5rem' }} />
                    Upload
                </button>
                <input
                    type="file"
                    ref={fileInputRef}
                    style={{ display: 'none' }}
                    accept="video/*"
                    onChange={handleFileUpload}
                />
            </div>

            {/* Player Area */}
            <div className="glass-panel" style={{ flex: 1, borderRadius: '1rem', overflow: 'hidden', position: 'relative', background: 'black' }}>
                {videoSource?.type === 'youtube' ? (
                    <iframe
                        width="100%"
                        height="100%"
                        src={`https://www.youtube.com/embed/${videoSource.src}`}
                        title="YouTube video player"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : videoSource?.type === 'local' ? (
                    <video
                        src={videoSource.src}
                        controls
                        style={{ width: '100%', height: '100%' }}
                    />
                ) : (
                    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                        <Play size={48} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                        <p>Enter a URL or upload a video to start watching</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default VideoPlayer;
