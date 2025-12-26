import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useSocket } from '../contexts/SocketContext';
import { videosAPI } from '../services/api';
import VideoUpload from '../components/video/VideoUpload';
import VideoPlayer from '../components/video/VideoPlayer';
import { motion, useSpring, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from '../components/layout/Navbar';
import {
    Search,
    Filter,
    Trash2,
    RefreshCcw,
    Play,
    Clock,
    CheckCircle,
    AlertTriangle,
    FileVideo,
    MoreVertical
} from 'lucide-react';

// Magnetic Button (Stronger Effect)
const MagneticButton = ({ children, onClick, variant = 'primary', className = '' }) => {
    const ref = useRef(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouse = (e) => {
        const { clientX, clientY } = e;
        const { left, top, width, height } = ref.current.getBoundingClientRect();
        const x = (clientX - (left + width / 2)) * 0.25;
        const y = (clientY - (top + height / 2)) * 0.25;
        setPosition({ x, y });
    };

    const reset = () => setPosition({ x: 0, y: 0 });
    const springConfig = { stiffness: 120, damping: 12, mass: 0.1 };
    const x = useSpring(position.x, springConfig);
    const y = useSpring(position.y, springConfig);

    return (
        <motion.button
            ref={ref}
            onMouseMove={handleMouse}
            onMouseLeave={reset}
            style={{ x, y }}
            className={`btn btn-${variant} ${className}`}
            onClick={onClick}
            whileTap={{ scale: 0.95 }}
        >
            {children}
        </motion.button>
    );
};

const Library = () => {
    const { user } = useAuth();
    const { processingUpdates } = useSocket();
    const [videos, setVideos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [showUpload, setShowUpload] = useState(false);
    const [filters, setFilters] = useState({
        status: '',
        classification: '',
        search: ''
    });

    useEffect(() => {
        fetchVideos();
    }, [filters]);

    useEffect(() => {
        const hasCompleted = Object.values(processingUpdates).some(
            u => u.status === 'completed' || u.status === 'failed'
        );
        if (hasCompleted) {
            fetchVideos();
        }
    }, [processingUpdates]);

    const fetchVideos = async () => {
        try {
            const params = {};
            if (filters.status) params.status = filters.status;
            if (filters.classification) params.classification = filters.classification;
            if (filters.search) params.search = filters.search;

            const response = await videosAPI.getAll(params);
            setVideos(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch videos');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (videoId) => {
        if (!window.confirm('Are you sure you want to delete this video?')) return;

        try {
            await videosAPI.delete(videoId);
            toast.success('Video deleted successfully');
            fetchVideos();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete video');
        }
    };

    const handleReprocess = async (videoId) => {
        try {
            await videosAPI.reprocess(videoId);
            toast.success('Reprocessing started');
            fetchVideos();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to reprocess');
        }
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const canManage = user?.role === 'editor' || user?.role === 'admin';

    // Status Badge Component
    const StatusBadge = ({ status, classification }) => {
        let color = 'gray';
        let icon = <Clock size={12} />;
        let text = status;

        if (status === 'completed') {
            if (classification === 'safe') {
                color = 'green';
                icon = <CheckCircle size={12} />;
                text = 'Safe';
            } else if (classification === 'flagged') {
                color = 'red';
                icon = <AlertTriangle size={12} />;
                text = 'Flagged';
            }
        } else if (status === 'processing') {
            color = 'blue';
            icon = <RefreshCcw size={12} className="spin" />;
            text = 'Processing';
        }

        const colors = {
            green: { bg: 'rgba(34, 197, 94, 0.2)', text: '#4ade80', border: 'rgba(34, 197, 94, 0.3)' },
            red: { bg: 'rgba(239, 68, 68, 0.2)', text: '#f87171', border: 'rgba(239, 68, 68, 0.3)' },
            blue: { bg: 'rgba(59, 130, 246, 0.2)', text: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)' },
            gray: { bg: 'rgba(156, 163, 175, 0.2)', text: '#d1d5db', border: 'rgba(156, 163, 175, 0.3)' }
        };

        const c = colors[color];

        return (
            <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '100px',
                background: c.bg,
                color: c.text,
                border: `1px solid ${c.border}`,
                fontSize: '0.75rem',
                fontWeight: '600',
                textTransform: 'uppercase',
                letterSpacing: '0.05em'
            }}>
                {icon}
                <span>{text}</span>
            </div>
        );
    };

    return (
        <div className="dashboard-container">
            <Navbar />

            <div className="dashboard-content">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '32px'
                    }}
                >
                    <div>
                        <h1 className="welcome-text">Video Library</h1>
                        <p className="welcome-sub">Manage and review all your uploaded content</p>
                    </div>
                    {canManage && (
                        <MagneticButton onClick={() => setShowUpload(true)} variant="primary">
                            + Upload Video
                        </MagneticButton>
                    )}
                </motion.div>

                {/* Filters */}
                <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{
                        display: 'flex',
                        gap: '16px',
                        marginBottom: '32px',
                        padding: '16px',
                        alignItems: 'center',
                        flexWrap: 'wrap'
                    }}
                >
                    <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.5)' }} />
                        <input
                            type="text"
                            placeholder="Search videos..."
                            value={filters.search}
                            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                            className="form-input"
                            style={{ paddingLeft: '40px', width: '100%' }}
                        />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <Filter size={18} style={{ color: 'rgba(255,255,255,0.5)' }} />
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                            className="form-input"
                            style={{ minWidth: '140px' }}
                        >
                            <option value="">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="processing">Processing</option>
                            <option value="completed">Completed</option>
                            <option value="failed">Failed</option>
                        </select>
                        <select
                            value={filters.classification}
                            onChange={(e) => setFilters({ ...filters, classification: e.target.value })}
                            className="form-input"
                            style={{ minWidth: '160px' }}
                        >
                            <option value="">All Types</option>
                            <option value="safe">Safe Content</option>
                            <option value="flagged">Flagged</option>
                        </select>
                    </div>

                    {(filters.search || filters.status || filters.classification) && (
                        <button
                            onClick={() => setFilters({ status: '', classification: '', search: '' })}
                            style={{
                                background: 'transparent',
                                border: 'none',
                                color: 'rgba(255,255,255,0.6)',
                                cursor: 'pointer',
                                fontSize: '0.9rem',
                                padding: '8px 16px',
                                textDecoration: 'underline'
                            }}
                        >
                            Clear Filters
                        </button>
                    )}
                </motion.div>

                {/* Video Grid */}
                {loading ? (
                    <div className="loading-state">Loading your library...</div>
                ) : videos.length > 0 ? (
                    <motion.div className="video-grid" layout>
                        <AnimatePresence>
                            {videos.map((video, i) => {
                                const processingUpdate = processingUpdates[video._id];
                                const isProcessing = video.status === 'processing' || video.status === 'pending';

                                return (
                                    <motion.div
                                        key={video._id}
                                        className="glass-panel video-card"
                                        layout
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.9 }}
                                        transition={{ duration: 0.4, delay: i * 0.05 }}
                                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}
                                    >
                                        <div
                                            className="video-thumbnail"
                                            onClick={() => video.status === 'completed' && setSelectedVideo(video)}
                                            style={{ cursor: video.status === 'completed' ? 'pointer' : 'default' }}
                                        >
                                            <div className="thumbnail-overlay">
                                                {video.status === 'completed' ? <Play size={32} fill="white" /> : <RefreshCcw size={32} className="spin" />}
                                            </div>

                                            {isProcessing && (
                                                <div style={{ position: 'absolute', bottom: '0', left: '0', right: '0', height: '4px', background: 'rgba(0,0,0,0.3)' }}>
                                                    <motion.div
                                                        style={{ height: '100%', background: '#3b82f6' }}
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${processingUpdate?.progress || video.processingProgress}%` }}
                                                    />
                                                </div>
                                            )}

                                            <div style={{ position: 'absolute', top: '12px', right: '12px' }}>
                                                <StatusBadge status={video.status} classification={video.classification} />
                                            </div>
                                        </div>

                                        <div className="video-info">
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                                                <h3 className="video-title">{video.title}</h3>
                                                {canManage && (
                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        <button
                                                            onClick={() => handleDelete(video._id)}
                                                            style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}
                                                            title="Delete"
                                                        >
                                                            <Trash2 size={16} />
                                                        </button>
                                                        {(video.status === 'completed' || video.status === 'failed') && (
                                                            <button
                                                                onClick={() => handleReprocess(video._id)}
                                                                style={{ background: 'transparent', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}
                                                                title="Reprocess"
                                                            >
                                                                <RefreshCcw size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            <div className="video-meta">
                                                <span>{formatFileSize(video.size)}</span>
                                                <span>•</span>
                                                <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </motion.div>
                ) : (
                    <motion.div
                        className="glass-panel empty-state"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                    >
                        <div className="empty-icon-wrapper">
                            <FileVideo size={48} />
                        </div>
                        <h3>No videos found</h3>
                        <p>
                            {filters.search || filters.status || filters.classification
                                ? 'Try adjusting your filters'
                                : 'Upload your first video to get started'}
                        </p>
                        {canManage && !filters.search && (
                            <MagneticButton onClick={() => setShowUpload(true)} variant="primary">
                                Upload Video
                            </MagneticButton>
                        )}
                    </motion.div>
                )}
            </div>

            {showUpload && (
                <VideoUpload
                    onClose={() => setShowUpload(false)}
                    onUploadComplete={() => {
                        fetchVideos();
                        setShowUpload(false);
                    }}
                />
            )}

            {selectedVideo && (
                <VideoPlayer
                    video={selectedVideo}
                    token={localStorage.getItem('token')}
                    onClose={() => setSelectedVideo(null)}
                />
            )}
        </div>
    );
};

export default Library;
