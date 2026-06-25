import React, { useState } from "react";
import { apiClient, ApiError } from "../api/client";

interface RegisterPageProps {
    onRegisterSuccess: (user: any) => void;
    onNavigateToLogin: () => void;
}

export const RegisterPage: React.FC<RegisterPageProps> = ({
    onRegisterSuccess,
    onNavigateToLogin,
}) => {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);

        if (!name || !email || !password || !confirmPassword) {
            setError("Veuillez remplir tous les champs.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Les mots de passe ne correspondent pas.");
            return;
        }

        if (password.length < 6) {
            setError("Le mot de passe doit contenir au moins 6 caractères.");
            return;
        }

        setLoading(true);
        try {
            // Register
            await apiClient.auth.register(email, password, name);
            // Automatic Login after register
            await apiClient.auth.login(email, password);
            const user = await apiClient.auth.me();
            onRegisterSuccess(user);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError("Une erreur est survenue lors de l'inscription.");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-container animate-fade-in">
            <div className="login-card glass-panel">
                <div className="login-header">
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="url(#register-logo-grad)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="login-logo">
                        <defs>
                            <linearGradient id="register-logo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#6366f1" />
                                <stop offset="100%" stopColor="#a855f7" />
                            </linearGradient>
                        </defs>
                        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                    </svg>
                    <h2>Créer un compte CollabPlan</h2>
                    <p className="login-subtitle">Rejoignez-nous pour organiser votre travail</p>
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
                        <label className="form-label" htmlFor="name">Nom complet ou Pseudo</label>
                        <input
                            type="text"
                            id="name"
                            className="input-field"
                            placeholder="Eli Moktar"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="email">Adresse email</label>
                        <input
                            type="email"
                            id="email"
                            className="input-field"
                            placeholder="eli@exemple.com"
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
                            placeholder="Min. 6 caractères"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="confirmPassword">Confirmer le mot de passe</label>
                        <input
                            type="password"
                            id="confirmPassword"
                            className="input-field"
                            placeholder="••••••••"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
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
                        {loading ? "Création du compte..." : "S'inscrire"}
                    </button>
                </form>

                <div className="login-footer">
                    <span>Déjà inscrit ?</span>
                    <button className="link-btn" onClick={onNavigateToLogin}>
                        Se connecter
                    </button>
                </div>
            </div>
        </div>
    );
};
