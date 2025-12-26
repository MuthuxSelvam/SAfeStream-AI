import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { videosAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { UploadCloud, X, FileVideo, Loader, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const VideoUpload = ({ onClose, onUploadComplete }) => {
    const [file, setFile] = useState(null);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [uploading, setUploading] = useState(false);
    const [progress, setProgress] = useState(0);

    const onDrop = useCallback(acceptedFiles => {
        const selectedFile = acceptedFiles[0];
        if (selectedFile) {
            setFile(selectedFile);
            setTitle(selectedFile.name.replace(/\.[^/.]+$/, ""));
        }
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'video/*': ['.mp4', '.mov', '.avi', '.mkv']
        },
        multiple: false
    });

    const removeFile = (e) => {
        e.stopPropagation();
        setFile(null);
        setProgress(0);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!file || !title) return;

        setUploading(true);
        const formData = new FormData();
        formData.append('video', file);
        formData.append('title', title);
        formData.append('description', description);

        try {
            await videosAPI.upload(formData, (progressEvent) => {
                const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
                setProgress(percentCompleted);
            });

            toast.success('Video uploaded successfully!');
            onUploadComplete();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Upload failed');
            setUploading(false);
            setProgress(0);
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <motion.div
                className="modal-content glass-panel"
                onClick={e => e.stopPropagation()}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
            >
                <div className="modal-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <div style={{ padding: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                            <Film size={24} color="#60a5fa" />
                        </div>
                        <h2 style={{ fontSize: '1.5rem', fontWeight: '600', margin: 0 }}>Upload Video</h2>
                    </div>
                    <button className="close-btn" onClick={onClose}>
                        <X size={24} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>
                    {!file ? (
                        <div
                            {...getRootProps()}
                            className={`dropzone ${isDragActive ? 'active' : ''}`}
                        >
                            <input {...getInputProps()} />
                            <div className="dropzone-content">
                                <UploadCloud size={64} style={{ marginBottom: '16px', opacity: 0.8 }} />
                                <p className="dropzone-text">
                                    {isDragActive ? "Drop video here" : "Drag & drop video here"}
                                </p>
                                <p className="dropzone-hint">Supports MP4, MOV, AVI, MKV</p>
                            </div>
                        </div>
                    ) : (
                        <div className={`dropzone has-file`}>
                            <div className="file-preview">
                                <div style={{ padding: '12px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px' }}>
                                    <FileVideo size={32} color="#4ade80" />
                                </div>
                                <div className="file-info">
                                    <p className="file-name">{file.name}</p>
                                    <p className="file-size">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                </div>
                                {!uploading && (
                                    <button type="button" className="remove-file" onClick={removeFile}>
                                        <X size={16} />
                                    </button>
                                )}
                            </div>
                            {uploading && (
                                <div className="upload-progress" style={{ marginTop: '24px' }}>
                                    <div className="progress-bar-bg" style={{ marginBottom: '8px' }}>
                                        <motion.div
                                            className="progress-bar-fill"
                                            initial={{ width: 0 }}
                                            animate={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                        <span>Uploading...</span>
                                        <span>{progress}%</span>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="form-group">
                        <label className="form-label">Video Title</label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Give your video a clear title"
                            className="form-input"
                            required
                            disabled={uploading}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="What's this video about?"
                            className="form-input"
                            rows="3"
                            disabled={uploading}
                            style={{ resize: 'none' }}
                        />
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-outline"
                            onClick={onClose}
                            disabled={uploading}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={!file || !title || uploading}
                            style={{ display: 'flex', alignItems: 'center', gap: '8px' }}
                        >
                            {uploading ? (
                                <>
                                    <Loader size={18} className="spin" />
                                    <span>Processing...</span>
                                </>
                            ) : (
                                'Upload Video'
                            )}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
};

export default VideoUpload;
