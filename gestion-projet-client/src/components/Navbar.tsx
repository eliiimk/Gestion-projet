import React from "react";

interface NavbarProps {
    user: { name: string; email: string } | null;
    onLogout: () => void;
    onGoHome: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onLogout, onGoHome }) => {
    return (
        <header className="navbar-container">
            <div className="navbar-content">
                <div className="navbar-logo" onClick={onGoHome} style={{ cursor: "pointer" }}>
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="url(#logo-grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: "0.5rem" }}>
                        <defs>
                            <linearGradient id="logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                        </defs>
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <span className="navbar-title">CollabPlan</span>
                </div>
                
                {user && (
                    <div className="navbar-user-section">
                        <div className="user-info">
                            <span className="user-name">{user.name}</span>
                            <span className="user-email">{user.email}</span>
                        </div>
                        <div className="user-avatar" title={user.name}>
                            {user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                        </div>
                        <button className="btn btn-secondary btn-sm logout-btn" onClick={onLogout}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                                <polyline points="16 17 21 12 16 7"></polyline>
                                <line x1="21" y1="12" x2="9" y2="12"></line>
                            </svg>
                            <span>Déconnexion</span>
                        </button>
                    </div>
                )}
            </div>
            
            <style>{`
                .navbar-container {
                    background-color: rgba(15, 23, 42, 0.6);
                    backdrop-filter: blur(12px);
                    -webkit-backdrop-filter: blur(12px);
                    border-bottom: 1px solid rgba(255, 255, 255, 0.08);
                    position: sticky;
                    top: 0;
                    z-index: 100;
                }
                .navbar-content {
                    max-width: 1200px;
                    margin: 0 auto;
                    padding: 0.85rem 1.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .navbar-logo {
                    display: flex;
                    align-items: center;
                }
                .navbar-title {
                    font-size: 1.25rem;
                    font-weight: 800;
                    background: linear-gradient(135deg, #f8fafc 30%, #94a3b8 100%);
                    -webkit-background-clip: text;
                    -webkit-text-fill-color: transparent;
                    letter-spacing: -0.03em;
                }
                .navbar-user-section {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }
                .user-info {
                    display: flex;
                    flex-direction: column;
                    align-items: flex-end;
                }
                .user-name {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--text-main);
                }
                .user-email {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                }
                .user-avatar {
                    width: 34px;
                    height: 34px;
                    border-radius: var(--radius-full);
                    background: linear-gradient(135deg, var(--primary) 0%, var(--accent) 100%);
                    color: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.875rem;
                    font-weight: 700;
                    box-shadow: 0 0 10px rgba(99, 102, 241, 0.3);
                }
                .logout-btn {
                    display: flex;
                    align-items: center;
                    gap: 0.4rem;
                }
                @media (max-width: 640px) {
                    .user-info {
                        display: none;
                    }
                    .navbar-content {
                        padding: 0.85rem 1rem;
                    }
                }
            `}</style>
        </header>
    );
};
