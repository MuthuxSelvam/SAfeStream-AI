import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { motion } from 'framer-motion';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const location = useLocation();

    return (
        <div className="nav-container">
            <motion.nav
                className="nav-pill"
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            >
                {/* Logo/Brand */}
                <Link to="/" className="nav-item" style={{ fontWeight: 700, paddingLeft: '20px' }}>
                    SafeStream AI
                </Link>

                {/* Links */}
                <div style={{ display: 'flex', gap: '4px' }}>
                    <Link
                        to="/"
                        className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    >
                        Home
                    </Link>
                    <a href="/#about" className="nav-item" style={{ opacity: 0.7 }}>About</a>
                    {isAuthenticated && (
                        <Link
                            to="/dashboard"
                            className={`nav-item ${location.pathname === '/dashboard' ? 'active' : ''}`}
                        >
                            App
                        </Link>
                    )}
                    {isAuthenticated && user?.role === 'admin' && (
                        <Link
                            to="/admin"
                            className={`nav-item ${location.pathname === '/admin' ? 'active' : ''}`}
                        >
                            Admin
                        </Link>
                    )}
                </div>

                {/* CTA */}
                <div style={{ paddingLeft: '8px' }}>
                    {isAuthenticated ? (
                        <button onClick={logout} className="nav-cta" style={{ cursor: 'pointer' }}>
                            Sign Out <span>→</span>
                        </button>
                    ) : (
                        <Link to="/login" className="nav-cta">
                            Sign In <span>→</span>
                        </Link>
                    )}
                </div>
            </motion.nav>
        </div>
    );
};

export default Navbar;
