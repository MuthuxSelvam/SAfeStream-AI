import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Shield, AlertTriangle, AlertCircle } from 'lucide-react';
import { videosAPI } from '../../services/api';

const VideoPlayer = ({ video, token, onClose }) => {
    const videoRef = useRef(null);
    const [isPlaying, setIsPlaying] = useState(false);

    // Construct the stream URL using the API helper
    const streamUrl = `${videosAPI.getStreamUrl(video._id)}?token=${token}`;

    const getStatusIcon = (classification) => {
        switch (classification) {
            case 'safe': return <Shield size={16} />;
            case 'flagged': return <AlertTriangle size={16} />;
            default: return <AlertCircle size={16} />;
        }
    };

    const getStatusColor = (classification) => {
        switch (classification) {
            case 'safe': return 'var(--success)';
            case 'flagged': return 'var(--danger)';
            default: return 'var(--warning)';
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                className="modal-overlay"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                style={{ zIndex: 9999, backdropFilter: 'blur(12px)' }}
            >
                <motion.div
                    className="modal-content glass-panel"
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ type: "spring", damping: 25, stiffness: 300 }}
                    onClick={e => e.stopPropagation()}
                    style={{ padding: 0, overflow: 'hidden', maxWidth: '900px', background: 'rgba(0,0,0,0.8)' }}
                >
                    <div className="video-wrapper" style={{ position: 'relative', width: '100%', aspectRatio: '16/9', background: 'black' }}>
                        <video
                            ref={videoRef}
                            src={streamUrl}
                            style={{ width: '100%', height: '100%', display: 'block' }}
                            onPlay={() => setIsPlaying(true)}
                            onPause={() => setIsPlaying(false)}
                            controls
                            autoPlay
                            controlsList="nodownload"
                        />
                        <button
                            onClick={onClose}
                            className="close-player-btn"
                            style={{
                                position: 'absolute',
                                top: '20px',
                                right: '20px',
                                background: 'rgba(0,0,0,0.5)',
                                border: '1px solid rgba(255,255,255,0.2)',
                                color: 'white',
                                width: '40px',
                                height: '40px',
                                borderRadius: '50%',
                                cursor: 'pointer',
                                zIndex: 10,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                backdropFilter: 'blur(4px)',
                                transition: 'all 0.2s'
                            }}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <div style={{ padding: '24px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
                            <div>
                                <h2 style={{ margin: '0 0 8px 0', fontSize: '1.5rem', fontWeight: '600' }}>{video.title}</h2>
                                <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: '0.95rem' }}>
                                    {video.description || 'No description provided'}
                                </p>
                            </div>
                            <div
                                className={`status-badge ${video.classification}`}
                                style={{
                                    padding: '8px 16px',
                                    borderRadius: '100px',
                                    background: `rgba(${video.classification === 'safe' ? '34, 197, 94' : '239, 68, 68'}, 0.2)`,
                                    color: video.classification === 'safe' ? '#4ade80' : '#f87171',
                                    border: `1px solid rgba(${video.classification === 'safe' ? '34, 197, 94' : '239, 68, 68'}, 0.3)`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    fontWeight: '600',
                                    fontSize: '0.9rem'
                                }}
                            >
                                {getStatusIcon(video.classification)}
                                <span style={{ textTransform: 'capitalize' }}>{video.classification}</span>
                            </div>
                        </div>

                        <div style={{ display: 'flex', gap: '24px', paddingTop: '16px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                            <div className="meta-item">
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Confidence Score</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{video.sensitivityScore || 'N/A'}</span>
                            </div>
                            <div className="meta-item">
                                <span style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '4px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Uploaded</span>
                                <span style={{ fontSize: '1.1rem', fontWeight: '500' }}>{new Date(video.createdAt).toLocaleDateString()}</span>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
};

export default VideoPlayer;
