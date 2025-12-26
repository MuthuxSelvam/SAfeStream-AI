import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { videosAPI } from '../../services/api';
import VideoUpload from '../video/VideoUpload';
import VideoPlayer from '../video/VideoPlayer';
import { motion, useSpring } from 'framer-motion';
import toast from 'react-hot-toast';
import Navbar from "../layout/Navbar";
import {
    Activity,
    Shield,
    AlertTriangle,
    CheckCircle,
    Video,
    Upload,
    Signal,
    Clock,
    Play
} from 'lucide-react';

// Magnetic Button Component
const MagneticButton = ({ children, onClick, variant = 'primary' }) => {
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
            className={`btn btn-${variant} magnetic-btn`}
            onClick={onClick}
            whileTap={{ scale: 0.95 }}
        >
            {children}
        </motion.button>
    );
};

// Animated Stat Card
const StatCard = ({ icon: Icon, value, label, color, delay = 0, onClick, isActive }) => (
    <motion.div
        className={`glass-panel stat-card ${isActive ? 'active' : ''}`}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay, ease: 'easeOut' }}
        whileHover={{ y: -5, transition: { duration: 0.2 } }}
        onClick={onClick}
        style={{
            cursor: 'pointer',
            border: isActive ? `1px solid rgb(${color})` : '1px solid rgba(255, 255, 255, 0.1)',
            background: isActive ? `rgba(${color}, 0.1)` : 'rgba(255, 255, 255, 0.03)'
        }}
    >
        <div className="stat-icon-wrapper" style={{ background: `rgba(${color}, 0.1)`, color: `rgb(${color})` }}>
            <Icon size={24} />
        </div>
        <div className="stat-content">
            <span className="stat-value">{value}</span>
            <span className="stat-label">{label}</span>
        </div>
    </motion.div>
);

const Dashboard = () => {
    const { user } = useAuth();
    const { processingUpdates, connected } = useSocket();
    const [videos, setVideos] = useState([]);
    const [stats, setStats] = useState({
        total: 0,
        processing: 0,
        safe: 0,
        flagged: 0
    });
    const [loading, setLoading] = useState(true);
    const [showUpload, setShowUpload] = useState(false);
    const [selectedVideo, setSelectedVideo] = useState(null);
    const [filter, setFilter] = useState('all'); // 'all', 'processing', 'safe', 'flagged'

    useEffect(() => {
        fetchVideos();
    }, []);

    useEffect(() => {
        if (Object.keys(processingUpdates).length > 0) {
            fetchVideos();
        }
    }, [processingUpdates]);

    const fetchVideos = async () => {
        try {
            const response = await videosAPI.getAll();
            const videoList = response.data.data;
            setVideos(videoList);

            setStats({
                total: videoList.length,
                processing: videoList.filter(v => v.status === 'processing' || v.status === 'pending').length,
                safe: videoList.filter(v => v.classification === 'safe').length,
                flagged: videoList.filter(v => v.classification === 'flagged').length
            });
        } catch (error) {
            console.error(error);
            // toast.error('Failed to fetch videos'); // Suppress initial load error if API isn't ready
        } finally {
            setLoading(false);
        }
    };

    const getProcessingVideos = () => videos.filter(v => v.status === 'processing' || v.status === 'pending');

    const getFilteredVideos = () => {
        let filtered = videos;
        if (filter === 'processing') {
            filtered = videos.filter(v => v.status === 'processing' || v.status === 'pending');
        } else if (filter === 'safe') {
            filtered = videos.filter(v => v.classification === 'safe');
        } else if (filter === 'flagged') {
            filtered = videos.filter(v => v.classification === 'flagged');
        }
        // If filter is 'all', show everything (or maybe exclude processing from main list if preferred, but usually all means all)
        return filtered;
    };

    // For display, we might want to paginate or just show all filtered
    const displayVideos = getFilteredVideos();

    const canUpload = user?.role === 'editor' || user?.role === 'admin';

    return (
        <div className="dashboard-container">
            <Navbar />

            <div className="dashboard-content">
                {/* Header Section */}
                <header className="dashboard-header">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <h1 className="welcome-text">Welcome back, {user?.name?.split(' ')[0]}</h1>
                        <p className="welcome-sub">Here's your content safety overview</p>
                    </motion.div>

                    <motion.div
                        className="header-actions"
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className={`status-pill ${connected ? 'connected' : 'disconnected'}`}>
                            <Signal size={14} />
                            <span>{connected ? 'System Online' : 'Connecting...'}</span>
                        </div>
                        {canUpload && (
                            <MagneticButton onClick={() => setShowUpload(true)}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Upload size={18} />
                                    <span>Upload Video</span>
                                </div>
                            </MagneticButton>
                        )}
                    </motion.div>
                </header>

                {/* Stats Grid */}
                <div className="stats-grid">
                    <StatCard
                        icon={Video}
                        value={stats.total}
                        label="Total Videos"
                        color="255, 255, 255"
                        delay={0.1}
                        isActive={filter === 'all'}
                        onClick={() => setFilter('all')}
                    />
                    <StatCard
                        icon={Activity}
                        value={stats.processing}
                        label="Processing"
                        color="59, 130, 246"
                        delay={0.2}
                        isActive={filter === 'processing'}
                        onClick={() => setFilter('processing')}
                    />
                    <StatCard
                        icon={CheckCircle}
                        value={stats.safe}
                        label="Safe Content"
                        color="34, 197, 94"
                        delay={0.3}
                        isActive={filter === 'safe'}
                        onClick={() => setFilter('safe')}
                    />
                    <StatCard
                        icon={AlertTriangle}
                        value={stats.flagged}
                        label="Flagged Issues"
                        color="239, 68, 68"
                        delay={0.4}
                        isActive={filter === 'flagged'}
                        onClick={() => setFilter('flagged')}
                    />
                </div>

                {/* Main Content Area */}
                <div className="dashboard-main">
                    {/* Processing Section - Only show if not filtering for safe/flagged or if specifically filtering for processing */}
                    {(getProcessingVideos().length > 0 && (filter === 'all' || filter === 'processing')) && (
                        <motion.div
                            className="section-container"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                        >
                            <h2 className="section-title">
                                <Activity size={20} />
                                Creating Analysis
                            </h2>
                            <div className="processing-list">
                                {getProcessingVideos().map(video => {
                                    const update = processingUpdates[video._id];
                                    const progress = update?.progress || video.processingProgress || 0;

                                    return (
                                        <div key={video._id} className="glass-panel processing-card">
                                            <div className="processing-info">
                                                <h4>{video.title}</h4>
                                                <p>{update?.message || 'Initializing AI models...'}</p>
                                            </div>
                                            <div className="processing-status">
                                                <div className="progress-bar-bg">
                                                    <motion.div
                                                        className="progress-bar-fill"
                                                        initial={{ width: 0 }}
                                                        animate={{ width: `${progress}%` }}
                                                        transition={{ duration: 0.5 }}
                                                    />
                                                </div>
                                                <span className="progress-text">{progress}%</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </motion.div>
                    )}

                    {/* Filtered Videos Grid */}
                    <motion.div
                        className="section-container"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <h2 className="section-title">
                            {filter === 'processing' ? <Activity size={20} /> :
                                filter === 'safe' ? <CheckCircle size={20} /> :
                                    filter === 'flagged' ? <AlertTriangle size={20} /> :
                                        <Clock size={20} />}
                            {filter === 'all' ? 'Recent Analysis' :
                                filter === 'processing' ? 'Processing Videos' :
                                    filter === 'safe' ? 'Safe Videos' : 'Flagged Videos'}
                        </h2>

                        {loading ? (
                            <div className="loading-state">Loading your secure stream...</div>
                        ) : displayVideos.length > 0 ? (
                            <div className="video-grid">
                                {displayVideos.map((video, i) => (
                                    <motion.div
                                        key={video._id}
                                        className="glass-panel video-card"
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        transition={{ duration: 0.4, delay: i * 0.05 }}
                                        whileHover={{ y: -5, boxShadow: '0 10px 30px rgba(0,0,0,0.2)' }}
                                        onClick={() => setSelectedVideo(video)}
                                    >
                                        <div className="video-thumbnail">
                                            <div className="thumbnail-overlay">
                                                <Play size={32} fill="white" />
                                            </div>
                                            <div className={`status-badge ${video.classification}`}>
                                                {video.classification === 'safe' ? (
                                                    <><Shield size={12} /> Safe</>
                                                ) : video.classification === 'flagged' ? (
                                                    <><AlertTriangle size={12} /> Flagged</>
                                                ) : 'Pending'}
                                            </div>
                                        </div>
                                        <div className="video-info">
                                            <h3 className="video-title">{video.title}</h3>
                                            <div className="video-meta">
                                                <span>{new Date(video.createdAt).toLocaleDateString()}</span>
                                                <span>•</span>
                                                <span>{video.duration || '0:00'}</span>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="empty-state">
                                <div className="empty-icon-wrapper">
                                    <Video size={48} />
                                </div>
                                <h3>No videos found</h3>
                                <p>Try selecting a different filter or upload a new video.</p>
                                {canUpload && filter === 'all' && (
                                    <button className="btn btn-primary" onClick={() => setShowUpload(true)}>
                                        Start Analysis
                                    </button>
                                )}
                            </div>
                        )}
                    </motion.div>
                </div>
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

            {/* Video Player Modal */}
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

export default Dashboard;
