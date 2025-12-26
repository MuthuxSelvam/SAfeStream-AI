import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usersAPI } from '../services/api';
import toast from 'react-hot-toast';
import Navbar from '../components/layout/Navbar';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Search,
    Shield,
    Trash2,
    Edit2,
    User,
    Building,
    Mail,
    Lock,
    Users
} from 'lucide-react';

const Admin = () => {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        role: '',
        organization: ''
    });

    useEffect(() => {
        if (currentUser?.role === 'admin') {
            fetchUsers();
        }
    }, [currentUser]);

    const fetchUsers = async () => {
        try {
            const response = await usersAPI.getAll();
            setUsers(response.data.data);
        } catch (error) {
            toast.error('Failed to fetch users');
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setFormData({
            name: user.name,
            email: user.email,
            role: user.role,
            organization: user.organization
        });
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await usersAPI.update(editingUser._id, formData);
            toast.success('User updated successfully');
            setEditingUser(null);
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to update user');
        }
    };

    const handleDelete = async (userId) => {
        if (userId === currentUser?.id) {
            toast.error('You cannot delete yourself');
            return;
        }
        if (!window.confirm('Are you sure you want to delete this user?')) return;

        try {
            await usersAPI.delete(userId);
            toast.success('User deleted successfully');
            fetchUsers();
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to delete user');
        }
    };

    if (currentUser?.role !== 'admin') {
        return (
            <div className="dashboard-container">
                <Navbar />
                <div className="dashboard-content" style={{ textAlign: 'center', paddingTop: '150px' }}>
                    <div className="glass-panel" style={{ display: 'inline-block', padding: '48px', maxWidth: '400px' }}>
                        <Lock size={48} color="#ef4444" style={{ marginBottom: '24px' }} />
                        <h2>Access Denied</h2>
                        <p style={{ marginTop: '8px' }}>You need admin privileges to access this area.</p>
                    </div>
                </div>
            </div>
        );
    }

    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const RoleBadge = ({ role }) => {
        const styles = {
            admin: { bg: 'rgba(236, 72, 153, 0.2)', color: '#f472b6', border: 'rgba(236, 72, 153, 0.3)', icon: <Shield size={12} /> },
            editor: { bg: 'rgba(59, 130, 246, 0.2)', color: '#60a5fa', border: 'rgba(59, 130, 246, 0.3)', icon: <Edit2 size={12} /> },
            viewer: { bg: 'rgba(156, 163, 175, 0.2)', color: '#d1d5db', border: 'rgba(156, 163, 175, 0.3)', icon: <User size={12} /> }
        };
        const s = styles[role] || styles.viewer;

        return (
            <span style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '100px',
                background: s.bg,
                color: s.color,
                border: `1px solid ${s.border}`,
                fontSize: '12px',
                fontWeight: '600',
                textTransform: 'uppercase'
            }}>
                {s.icon}
                {role}
            </span>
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
                    style={{ marginBottom: '32px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}
                >
                    <div>
                        <h1 className="welcome-text">Admin Panel</h1>
                        <p className="welcome-sub">Manage users, permissions, and system settings</p>
                    </div>
                    <div className="glass-pill" style={{ display: 'flex', alignItems: 'center', padding: '8px 16px', gap: '8px' }}>
                        <Users size={16} color="rgba(255,255,255,0.7)" />
                        <span style={{ fontSize: '14px', fontWeight: '500' }}>{users.length} Total Users</span>
                    </div>
                </motion.div>

                {/* Main Content */}
                <motion.div
                    className="glass-panel"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    style={{ padding: '24px' }}
                >
                    {/* Toolbar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                        <h2 style={{ fontSize: '1.25rem', fontWeight: '600' }}>User Management</h2>
                        <div style={{ position: 'relative' }}>
                            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'rgba(255,255,255,0.4)' }} />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="form-input"
                                style={{ paddingLeft: '36px', width: '250px', fontSize: '14px', padding: '10px 10px 10px 36px' }}
                            />
                        </div>
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="loading-state">Loading users...</div>
                    ) : (
                        <div style={{ overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                        <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '500', fontSize: '13px', textTransform: 'uppercase' }}>User</th>
                                        <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '500', fontSize: '13px', textTransform: 'uppercase' }}>Role</th>
                                        <th style={{ padding: '16px', textAlign: 'left', color: 'var(--text-muted)', fontWeight: '500', fontSize: '13px', textTransform: 'uppercase' }}>Organization</th>
                                        <th style={{ padding: '16px', textAlign: 'right', color: 'var(--text-muted)', fontWeight: '500', fontSize: '13px', textTransform: 'uppercase' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <AnimatePresence>
                                        {filteredUsers.map((user) => (
                                            <motion.tr
                                                key={user._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}
                                            >
                                                <td style={{ padding: '16px' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                        <div style={{
                                                            width: '36px', height: '36px', borderRadius: '50%',
                                                            background: 'linear-gradient(135deg, #6366f1, #a855f7)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            fontSize: '14px', fontWeight: '600'
                                                        }}>
                                                            {user.name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div style={{ fontWeight: '500' }}>
                                                                {user.name}
                                                                {user._id === currentUser?.id && <span style={{ fontSize: '11px', background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: '4px', marginLeft: '8px' }}>YOU</span>}
                                                            </div>
                                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px' }}>
                                                    <RoleBadge role={user.role} />
                                                </td>
                                                <td style={{ padding: '16px', color: 'var(--text-secondary)' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                        <Building size={14} />
                                                        {user.organization || '—'}
                                                    </div>
                                                </td>
                                                <td style={{ padding: '16px', textAlign: 'right' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '8px' }}>
                                                        <button
                                                            onClick={() => handleEdit(user)}
                                                            className="btn btn-outline"
                                                            style={{ padding: '8px', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                                                            title="Edit User"
                                                        >
                                                            <Edit2 size={16} />
                                                        </button>
                                                        {user._id !== currentUser?.id && (
                                                            <button
                                                                onClick={() => handleDelete(user._id)}
                                                                className="btn btn-outline"
                                                                style={{ padding: '8px', borderRadius: '8px', border: '1px solid rgba(239,68,68,0.3)', color: '#f87171' }}
                                                                title="Delete User"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                        </div>
                    )}
                </motion.div>
            </div>

            {/* Edit User Modal */}
            {editingUser && (
                <div className="modal-overlay" onClick={() => setEditingUser(null)}>
                    <motion.div
                        className="modal-content"
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-header">
                            <h2>Edit User</h2>
                            <button className="close-btn" onClick={() => setEditingUser(null)}>×</button>
                        </div>

                        <form onSubmit={handleUpdate}>
                            <div className="form-group">
                                <label className="form-label">Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    required
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Email</label>
                                <input
                                    type="email"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    required
                                    className="form-input"
                                />
                            </div>

                            <div className="form-group">
                                <label className="form-label">Role</label>
                                <div style={{ position: 'relative' }}>
                                    <select
                                        value={formData.role}
                                        onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                        className="form-input"
                                        style={{ appearance: 'none' }}
                                    >
                                        <option value="viewer">Viewer</option>
                                        <option value="editor">Editor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                    <div style={{ position: 'absolute', right: '16px', top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', color: 'rgba(255,255,255,0.5)' }}>▼</div>
                                </div>
                            </div>

                            <div className="form-group">
                                <label className="form-label">Organization</label>
                                <input
                                    type="text"
                                    value={formData.organization}
                                    onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                                    className="form-input"
                                />
                            </div>

                            <div className="modal-footer">
                                <button type="button" className="btn btn-outline" onClick={() => setEditingUser(null)}>
                                    Cancel
                                </button>
                                <button type="submit" className="btn btn-primary" style={{ width: 'auto', padding: '12px 24px' }}>
                                    Save Changes
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default Admin;
