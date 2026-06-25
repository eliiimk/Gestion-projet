import React, { useState } from "react";
import { apiClient, ApiError } from "../api/client";

interface LoginPageProps {
    onLoginSuccess: (user: any) => void;
    onNavigateToRegister: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
    onLoginSuccess,
    onNavigateToRegister,
}) => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email || !password) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        setLoading(true);
        setError(null);
        try {
            await apiClient.auth.login(email, password);
            const user = await apiClient.auth.me();
            onLoginSuccess(user);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError("Une erreur est survenue lors de la connexion.");
            }
        } finally {
            setLoading(false);
        }
    };

    const handleDemoLogin = async (demoEmail: string) => {
        setLoading(true);
        setError(null);
        try {
            await apiClient.auth.login(demoEmail, "password123");
            const user = await apiClient.auth.me();
            onLoginSuccess(user);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError("Erreur lors de la connexion avec le compte démo.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container animate-fade-in">
            <div className="login-card glass-panel">
                <div className="login-header">
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="url(#login-logo-grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="login-logo">
                        <defs>
                            <linearGradient id="login-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                        </defs>
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <h2>Connexion à CollabPlan</h2>
                    <p className="login-subtitle">Gérez vos projets et collaborez avec vos équipes</p>
                </div>

                {error && (
                    <div className="error-alert">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="12" cy="12" r="10"></circle>
                            <line x1="12" y1="8" x2="12" y2="12"></line>
                            <line x1="12" y1="16" x2="12.01" y2="16"></line>
                        </svg>
                        <span>{error}</span>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Adresse email</label>
                        <input
                            type="email"
                            id="email"
                            className="input-field"
                            placeholder="nom@exemple.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="password">Mot de passe</label>
                        <input
                            type="password"
                            id="password"
                            className="input-field"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    <button 
                        type="submit" 
                        className="btn btn-primary w-full" 
                        disabled={loading}
                        style={{ width: "100%", marginTop: "0.5rem" }}
                    >
                        {loading ? "Connexion en cours..." : "Se connecter"}
                    </button>
                </form>

                <div className="login-divider">
                    <span>OU</span>
                </div>

                <div className="demo-accounts-section">
                    <p className="demo-title">Comptes de démonstration (Un clic)</p>
                    <div className="demo-buttons">
                        <button 
                            className="btn btn-secondary btn-sm demo-btn" 
                            onClick={() => handleDemoLogin("eli@example.com")}
                            disabled={loading}
                        >
                            Eli Moktar (Proprio)
                        </button>
                        <button 
                            className="btn btn-secondary btn-sm demo-btn" 
                            onClick={() => handleDemoLogin("mentor@example.com")}
                            disabled={loading}
                        >
                            Michel Mentor
                        </button>
                        <button 
                            className="btn btn-secondary btn-sm demo-btn" 
                            onClick={() => handleDemoLogin("student@example.com")}
                            disabled={loading}
                        >
                            Alice Étudiante
                        </button>
                    </div>
                </div>

                <div className="login-footer">
                    <span>Pas encore de compte ?</span>
                    <button className="link-btn" onClick={onNavigateToRegister}>
                        Créer un compte
                    </button>
                </div>
            </div>
        </div>
    );
};
