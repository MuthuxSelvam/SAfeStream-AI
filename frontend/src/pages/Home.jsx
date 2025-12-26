import { useRef } from 'react';
import Navbar from '../components/layout/Navbar';
import { motion, useScroll, useTransform } from 'framer-motion';

const Home = () => {
    return (
        <div style={{ position: 'relative' }}>
            <Navbar />



            <main className="stack-container" style={{ flexDirection: 'column', alignItems: 'center' }}>

                {/* HERO HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    style={{ textAlign: 'center', marginBottom: '120px', padding: '0 20px', maxWidth: '900px', zIndex: 10 }}
                >
                    <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', fontWeight: 700, marginBottom: '32px', lineHeight: 1.2, letterSpacing: '-0.02em', textShadow: '0 10px 30px rgba(0,0,0,0.2)' }}>
                        Intelligent Video Safety.<br />
                        <span style={{ opacity: 0.6, display: 'block', marginTop: '8px' }}>Real-Time. Enterprise-Ready.</span>
                    </h1>
                    <p style={{ maxWidth: '700px', margin: '0 auto', fontSize: '1.25rem', opacity: 0.9, lineHeight: 1.6 }}>
                        Upload. Analyze. Stream. SafeStream AI is a secure, multi-tenant video platform that
                        automatically analyzes uploaded videos for content sensitivity and delivers seamless streaming.
                    </p>

                    <div style={{ marginTop: '40px', display: 'flex', gap: '16px', justifyContent: 'center' }}>
                        <div className="tag">Trusted Video Intelligence</div>
                        <div className="tag">Modern Platforms</div>
                    </div>
                </motion.div>

                <div className="stack-wrapper">

                    {/* Card 01 */}
                    <div className="stack-card">
                        <div className="stack-sticky-wrapper">
                            <motion.div
                                className="card-glass"
                                initial={{ opacity: 0, y: 50 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ margin: "-100px" }}
                            >
                                <div className="tag">Safety First</div>
                                <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>AI Sensitivity Analysis</h2>
                                <p>Every video is processed through a multi-stage analysis pipeline that evaluates content safety and classifies videos as Safe or Flagged with confidence scoring.</p>
                            </motion.div>
                        </div>
                    </div>

                    {/* Card 02 */}
                    <div className="stack-card">
                        <div className="stack-sticky-wrapper">
                            <motion.div
                                className="card-glass"
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ margin: "-100px" }}
                                style={{ backdropFilter: 'blur(30px)' }}
                            >
                                <div className="tag">Observability</div>
                                <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Real-Time Visibility</h2>
                                <p>Track every stage of video processing live — from upload to analysis completion — with real-time progress updates powered by WebSockets.</p>
                            </motion.div>
                        </div>
                    </div>

                    {/* Card 03 */}
                    <div className="stack-card">
                        <div className="stack-sticky-wrapper">
                            <motion.div
                                className="card-glass"
                                initial={{ opacity: 0, scale: 0.9 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                viewport={{ margin: "-100px" }}
                                style={{ backdropFilter: 'blur(40px)' }}
                            >
                                <div className="tag">Security</div>
                                <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Enterprise Security</h2>
                                <p>Built-in authentication, role-based access control (RBAC), and strict tenant isolation ensure users only access what they’re authorized to see.</p>
                            </motion.div>
                        </div>
                    </div>

                    {/* Card 04 - New */}
                    <div className="stack-card" style={{ height: '80vh' }}>
                        <div className="stack-sticky-wrapper">
                            <motion.div
                                className="card-glass"
                                initial={{ opacity: 0, scale: 0.95 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                transition={{ duration: 0.6 }}
                                style={{
                                    background: 'rgba(255,255,255,0.2)',
                                    transform: 'scale(1.05)',
                                    zIndex: 10,
                                    boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
                                }}
                            >
                                <div className="tag">Performance</div>
                                <h2 style={{ fontSize: '2.5rem', marginBottom: '16px' }}>Seamless Streaming</h2>
                                <p>High-performance streaming using HTTP range requests ensures smooth playback across devices, networks, and video sizes.</p>
                            </motion.div>
                        </div>
                    </div>

                </div>
            </main>



            {/* About Section */}
            <footer id="about" style={{ marginTop: '100px', padding: '80px 20px', textAlign: 'center', position: 'relative', zIndex: 10 }}>
                <div style={{
                    maxWidth: '800px',
                    margin: '0 auto',
                    background: 'rgba(255,255,255,0.1)',
                    backdropFilter: 'blur(20px)',
                    padding: '40px',
                    borderRadius: '24px',
                    border: '1px solid rgba(255,255,255,0.2)'
                }}>
                    <h2 style={{ fontSize: '2rem', marginBottom: '20px' }}>About Me</h2>
                    <p style={{ fontSize: '1.1rem', lineHeight: '1.8', marginBottom: '30px', color: 'rgba(255,255,255,0.9)' }}>
                        Hi I’m <strong>Muthu Selvam</strong>. I’m a passionate developer crafting beautiful, scalable, and high-performance web applications with a strong focus on clean architecture, user experience, and modern technologies.
                    </p>
                    <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
                        <a href="https://github.com/MuthuxSelvam" target="_blank" rel="noopener noreferrer" className="nav-cta" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.2)' }}>GitHub</a>
                        <a href="https://www.instagram.com/mxthxselvam/" target="_blank" rel="noopener noreferrer" className="nav-cta" style={{ background: 'rgba(225, 48, 108, 0.3)', border: '1px solid rgba(255,255,255,0.2)' }}>Instagram</a>
                        <a href="https://3-d-portfolio-kohl-mu.vercel.app/" target="_blank" rel="noopener noreferrer" className="nav-cta" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)' }}>Portfolio</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default Home;
