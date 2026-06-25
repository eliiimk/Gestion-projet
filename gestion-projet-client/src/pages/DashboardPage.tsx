import React, { useState, useEffect } from "react";
import { apiClient, ApiError } from "../api/client";
import { ProjectCard } from "../components/ProjectCard";
import { Modal } from "../components/Modal";

interface Project {
    id: number;
    title: string;
    description: string;
    owner_id: number;
    owner: { id: number; name: string; email: string };
    participants: Array<{ id: number; name: string; email: string }>;
}

interface DashboardPageProps {
    currentUser: { id: number; name: string; email: string };
    onViewProject: (projectId: number) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
    currentUser,
    onViewProject,
}) => {
    const [projects, setProjects] = useState<Project[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    
    // Form States
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [editingProject, setEditingProject] = useState<Project | null>(null);
    const [submitLoading, setSubmitLoading] = useState(false);
    const [formError, setFormError] = useState<string | null>(null);

    const fetchProjects = async () => {
        setLoading(true);
        setError(null);
        try {
            const data = await apiClient.projects.list();
            setProjects(data);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError("Erreur lors de la récupération des projets.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProjects();
    }, []);

    const handleCreateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!title.trim()) {
            setFormError("Le titre est requis.");
            return;
        }

        setSubmitLoading(true);
        setFormError(null);
        try {
            await apiClient.projects.create(title, description);
            setIsCreateOpen(false);
            setTitle("");
            setDescription("");
            fetchProjects();
        } catch (err) {
            if (err instanceof ApiError) {
                setFormError(err.message);
            } else {
                setFormError("Impossible de créer le projet.");
            }
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleOpenEdit = (project: Project) => {
        setEditingProject(project);
        setTitle(project.title);
        setDescription(project.description);
        setFormError(null);
        setIsEditOpen(true);
    };

    const handleUpdateProject = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingProject) return;
        if (!title.trim()) {
            setFormError("Le titre est requis.");
            return;
        }

        setSubmitLoading(true);
        setFormError(null);
        try {
            await apiClient.projects.update(editingProject.id, title, description);
            setIsEditOpen(false);
            setEditingProject(null);
            setTitle("");
            setDescription("");
            fetchProjects();
        } catch (err) {
            if (err instanceof ApiError) {
                setFormError(err.message);
            } else {
                setFormError("Impossible de modifier le projet.");
            }
        } finally {
            setSubmitLoading(false);
        }
    };

    const handleDeleteProject = async (projectId: number) => {
        if (!confirm("Êtes-vous sûr de vouloir supprimer ce projet ? Cette action est irréversible et supprimera toutes les tâches associées.")) {
            return;
        }

        try {
            await apiClient.projects.delete(projectId);
            fetchProjects();
        } catch (err) {
            alert(err instanceof ApiError ? err.message : "Erreur lors de la suppression.");
        }
    };

    return (
        <main className="main-content animate-fade-in">
            <div className="dashboard-header">
                <div>
                    <h2>Tableau de bord</h2>
                    <p className="subtitle">Bienvenue, {currentUser.name}. Visualisez et gérez vos projets.</p>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setTitle("");
                    setDescription("");
                    setFormError(null);
                    setIsCreateOpen(true);
                }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    <span>Nouveau Projet</span>
                </button>
            </div>

            {error && (
                <div className="error-banner">
                    <p>{error}</p>
                    <button className="btn btn-secondary btn-sm" onClick={fetchProjects}>Réessayer</button>
                </div>
            )}

            {loading ? (
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Chargement des projets...</p>
                </div>
            ) : (
                <>
                    {projects.length === 0 ? (
                        <div className="empty-dashboard glass-panel">
                            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                                <polyline points="14 2 14 8 20 8"></polyline>
                                <line x1="9" y1="15" x2="15" y2="15"></line>
                                <line x1="12" y1="12" x2="12" y2="18"></line>
                            </svg>
                            <h3>Aucun projet trouvé</h3>
                            <p>Commencez par créer votre premier projet ou demandez à être ajouté en tant que participant.</p>
                            <button className="btn btn-primary" onClick={() => setIsCreateOpen(true)}>
                                Créer un projet
                            </button>
                        </div>
                    ) : (
                        <div className="projects-grid">
                            {projects.map((project) => (
                                <ProjectCard
                                    key={project.id}
                                    project={project}
                                    currentUserId={currentUser.id}
                                    onView={onViewProject}
                                    onEdit={handleOpenEdit}
                                    onDelete={handleDeleteProject}
                                />
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* CREATE PROJECT MODAL */}
            <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Créer un nouveau projet">
                <form onSubmit={handleCreateProject}>
                    {formError && <p className="modal-error-message">{formError}</p>}
                    
                    <div className="form-group">
                        <label className="form-label" htmlFor="new-project-title">Titre du projet *</label>
                        <input
                            type="text"
                            id="new-project-title"
                            className="input-field"
                            placeholder="ex. Refonte du site vitrine"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label" htmlFor="new-project-desc">Description</label>
                        <textarea
                            id="new-project-desc"
                            className="input-field"
                            rows={4}
                            placeholder="Décrivez brièvement les objectifs du projet..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="modal-footer" style={{ padding: "1rem 0 0 0", borderTop: "none" }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsCreateOpen(false)}>
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                            {submitLoading ? "Création..." : "Créer le projet"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* EDIT PROJECT MODAL */}
            <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modifier le projet">
                <form onSubmit={handleUpdateProject}>
                    {formError && <p className="modal-error-message">{formError}</p>}
                    
                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-project-title">Titre du projet *</label>
                        <input
                            type="text"
                            id="edit-project-title"
                            className="input-field"
                            placeholder="ex. Refonte du site vitrine"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            required
                        />
                    </div>
                    
                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-project-desc">Description</label>
                        <textarea
                            id="edit-project-desc"
                            className="input-field"
                            rows={4}
                            placeholder="Décrivez brièvement les objectifs du projet..."
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>

                    <div className="modal-footer" style={{ padding: "1rem 0 0 0", borderTop: "none" }}>
                        <button type="button" className="btn btn-secondary" onClick={() => {
                            setIsEditOpen(false);
                            setEditingProject(null);
                        }}>
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={submitLoading}>
                            {submitLoading ? "Mise à jour..." : "Enregistrer"}
                        </button>
                    </div>
                </form>
            </Modal>

            <style>{`
                .dashboard-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 2rem;
                }
                .dashboard-header h2 {
                    font-size: 1.75rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                }
                .subtitle {
                    color: var(--text-muted);
                    font-size: 0.95rem;
                    margin-top: 0.25rem;
                }
                .error-banner {
                    background-color: var(--danger-light);
                    border: 1px solid rgba(239, 68, 68, 0.2);
                    padding: 1rem 1.5rem;
                    border-radius: var(--radius-md);
                    margin-bottom: 2rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .error-banner p {
                    color: #fca5a5;
                    font-size: 0.9rem;
                }
                .loading-container {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 5rem 0;
                    gap: 1rem;
                    color: var(--text-muted);
                }
                .spinner {
                    width: 40px;
                    height: 40px;
                    border: 3px solid rgba(99, 102, 241, 0.1);
                    border-radius: 50%;
                    border-top-color: var(--primary);
                    animation: spin 1s ease-in-out infinite;
                }
                @keyframes spin {
                    to { transform: rotate(360deg); }
                }
                .empty-dashboard {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    padding: 4rem 2rem;
                    text-align: center;
                    max-width: 500px;
                    margin: 2rem auto;
                    gap: 1rem;
                }
                .empty-dashboard h3 {
                    font-size: 1.25rem;
                    font-weight: 700;
                    margin-top: 0.5rem;
                }
                .empty-dashboard p {
                    font-size: 0.9rem;
                    color: var(--text-muted);
                    line-height: 1.5;
                    margin-bottom: 0.5rem;
                }
                .projects-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 1.5rem;
                }
                .modal-error-message {
                    color: #fca5a5;
                    background-color: var(--danger-light);
                    border: 1px solid rgba(239, 68, 68, 0.2);
                    padding: 0.65rem 0.85rem;
                    border-radius: var(--radius-sm);
                    font-size: 0.85rem;
                    margin-bottom: 1rem;
                    line-height: 1.4;
                }
                @media (max-width: 640px) {
                    .dashboard-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                    }
                    .dashboard-header button {
                        width: 100%;
                    }
                }
            `}</style>
        </main>
    );
};
