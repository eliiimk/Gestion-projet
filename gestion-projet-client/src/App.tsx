import { useState, useEffect } from "react";
import { apiClient } from "./api/client";
import { Navbar } from "./components/Navbar";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { DashboardPage } from "./pages/DashboardPage";
import { ProjectDetailsPage } from "./pages/ProjectDetailsPage";

type Page = "login" | "register" | "dashboard" | "project-details";

interface User {
    id: number;
    name: string;
    email: string;
}

function App() {
    const [user, setUser] = useState<User | null>(null);
    const [page, setPage] = useState<Page>("login");
    const [selectedProjectId, setSelectedProjectId] = useState<number | null>(null);
    const [initialized, setInitialized] = useState(false);

    // Check auth on mount
    useEffect(() => {
        const checkAuth = async () => {
            if (apiClient.auth.isAuthenticated()) {
                try {
                    const currentUser = await apiClient.auth.me();
                    setUser(currentUser);
                    setPage("dashboard");
                } catch (e) {
                    apiClient.auth.logout();
                    setPage("login");
                }
            } else {
                setPage("login");
            }
            setInitialized(true);
        };
        checkAuth();
    }, []);

    const handleLoginSuccess = (loggedInUser: User) => {
        setUser(loggedInUser);
        setPage("dashboard");
    };

    const handleRegisterSuccess = (registeredUser: User) => {
        setUser(registeredUser);
        setPage("dashboard");
    };

    const handleLogout = () => {
        apiClient.auth.logout();
        setUser(null);
        setSelectedProjectId(null);
        setPage("login");
    };

    const handleViewProject = (projectId: number) => {
        setSelectedProjectId(projectId);
        setPage("project-details");
    };

    const handleBackToDashboard = () => {
        setSelectedProjectId(null);
        setPage("dashboard");
    };

    const handleGoHome = () => {
        if (user) {
            setSelectedProjectId(null);
            setPage("dashboard");
        }
    };

    if (!initialized) {
        return (
            <div className="app-init-loading">
                <div className="spinner"></div>
                <p>Initialisation de CollabPlan...</p>
                <style>{`
                    .app-init-loading {
                        display: flex;
                        flex-direction: column;
                        align-items: center;
                        justify-content: center;
                        min-height: 100vh;
                        gap: 1.5rem;
                        background-color: #0b0f19;
                        color: #94a3b8;
                        font-family: 'Plus Jakarta Sans', sans-serif;
                    }
                    .spinner {
                        width: 40px;
                        height: 40px;
                        border: 3px solid rgba(99, 102, 241, 0.1);
                        border-radius: 50%;
                        border-top-color: #6366f1;
                        animation: spin 1s ease-in-out infinite;
                    }
                    @keyframes spin {
                        to { transform: rotate(360deg); }
                    }
                `}</style>
            </div>
        );
    }

    return (
        <div className="app-container">
            {/* Show navbar if user is authenticated */}
            {user && (
                <Navbar 
                    user={user} 
                    onLogout={handleLogout} 
                    onGoHome={handleGoHome} 
                />
            )}

            {/* Main Page Area */}
            {!user ? (
                page === "register" ? (
                    <RegisterPage 
                        onRegisterSuccess={handleRegisterSuccess} 
                        onNavigateToLogin={() => setPage("login")} 
                    />
                ) : (
                    <LoginPage 
                        onLoginSuccess={handleLoginSuccess} 
                        onNavigateToRegister={() => setPage("register")} 
                    />
                )
            ) : (
                <>
                    {page === "dashboard" && (
                        <DashboardPage 
                            currentUser={user} 
                            onViewProject={handleViewProject} 
                        />
                    )}
                    {page === "project-details" && selectedProjectId !== null && (
                        <ProjectDetailsPage 
                            projectId={selectedProjectId} 
                            currentUser={user} 
                            onBackToDashboard={handleBackToDashboard} 
                        />
                    )}
                </>
            )}
        </div>
    );
}

export default App;
