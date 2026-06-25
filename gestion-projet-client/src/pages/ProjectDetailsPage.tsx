import React, { useState, useEffect } from "react";
import { apiClient, ApiError } from "../api/client";
import { KanbanBoard } from "../components/KanbanBoard";
import { Modal } from "../components/Modal";

interface User {
    id: number;
    name: string;
    email: string;
}

interface Project {
    id: number;
    title: string;
    description: string;
    owner_id: number;
    owner: User;
    participants: User[];
}

interface Task {
    id: number;
    title: string;
    description: string;
    status: string;
    project_id: number;
    assigned_user_id: number | null;
    assigned_user: User | null;
}

interface ProjectDetailsPageProps {
    projectId: number;
    currentUser: User;
    onBackToDashboard: () => void;
}

export const ProjectDetailsPage: React.FC<ProjectDetailsPageProps> = ({
    projectId,
    currentUser,
    onBackToDashboard,
}) => {
    const [project, setProject] = useState<Project | null>(null);
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal states
    const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false);
    const [isEditTaskOpen, setIsEditTaskOpen] = useState(false);
    
    // Add Participant form
    const [participantEmail, setParticipantEmail] = useState("");
    const [participantLoading, setParticipantLoading] = useState(false);
    const [participantError, setParticipantError] = useState<string | null>(null);
    const [participantSuccess, setParticipantSuccess] = useState(false);

    // Task Forms states
    const [taskTitle, setTaskTitle] = useState("");
    const [taskDescription, setTaskDescription] = useState("");
    const [taskStatus, setTaskStatus] = useState("todo");
    const [taskAssigneeId, setTaskAssigneeId] = useState<number | null>(null);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [taskSubmitLoading, setTaskSubmitLoading] = useState(false);
    const [taskFormError, setTaskFormError] = useState<string | null>(null);

    const fetchData = async () => {
        setLoading(true);
        setError(null);
        try {
            const projectData = await apiClient.projects.get(projectId);
            setProject(projectData);
            
            const tasksData = await apiClient.tasks.list(projectId);
            setTasks(tasksData);
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message);
            } else {
                setError("Erreur de chargement du projet.");
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, [projectId]);

    const handleAddParticipant = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!participantEmail.trim()) return;

        setParticipantLoading(true);
        setParticipantError(null);
        setParticipantSuccess(false);
        try {
            await apiClient.projects.addParticipant(projectId, participantEmail.trim());
            setParticipantSuccess(true);
            setParticipantEmail("");
            
            // Reload project info to get updated participants list
            const updatedProject = await apiClient.projects.get(projectId);
            setProject(updatedProject);
        } catch (err) {
            if (err instanceof ApiError) {
                setParticipantError(err.message);
            } else {
                setParticipantError("Impossible d'ajouter le participant.");
            }
        } finally {
            setParticipantLoading(false);
        }
    };

    const handleCreateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!taskTitle.trim()) {
            setTaskFormError("Le titre de la tâche est requis.");
            return;
        }

        setTaskSubmitLoading(true);
        setTaskFormError(null);
        try {
            await apiClient.tasks.create(projectId, taskTitle, taskDescription, taskStatus);
            setIsCreateTaskOpen(false);
            setTaskTitle("");
            setTaskDescription("");
            setTaskStatus("todo");
            
            // Reload tasks
            const tasksData = await apiClient.tasks.list(projectId);
            setTasks(tasksData);
        } catch (err) {
            setTaskFormError(err instanceof ApiError ? err.message : "Erreur de création.");
        } finally {
            setTaskSubmitLoading(false);
        }
    };

    const handleOpenEditTask = (task: Task) => {
        setEditingTask(task);
        setTaskTitle(task.title);
        setTaskDescription(task.description);
        setTaskStatus(task.status);
        setTaskAssigneeId(task.assigned_user_id);
        setTaskFormError(null);
        setIsEditTaskOpen(true);
    };

    const handleUpdateTask = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingTask) return;
        if (!taskTitle.trim()) {
            setTaskFormError("Le titre de la tâche est requis.");
            return;
        }

        setTaskSubmitLoading(true);
        setTaskFormError(null);
        try {
            await apiClient.tasks.update(editingTask.id, {
                title: taskTitle,
                description: taskDescription,
                status: taskStatus,
                assigned_user_id: taskAssigneeId,
            });
            setIsEditTaskOpen(false);
            setEditingTask(null);
            
            // Reload tasks
            const tasksData = await apiClient.tasks.list(projectId);
            setTasks(tasksData);
        } catch (err) {
            setTaskFormError(err instanceof ApiError ? err.message : "Erreur de modification.");
        } finally {
            setTaskSubmitLoading(false);
        }
    };

    const handleDeleteTask = async (taskId: number) => {
        if (!confirm("Voulez-vous vraiment supprimer cette tâche ?")) return;

        try {
            await apiClient.tasks.delete(taskId);
            setTasks(tasks.filter(t => t.id !== taskId));
        } catch (err) {
            alert("Impossible de supprimer la tâche.");
        }
    };

    const handleStatusChange = async (taskId: number, newStatus: string) => {
        try {
            await apiClient.tasks.update(taskId, { status: newStatus });
            setTasks(tasks.map(t => t.id === taskId ? { ...t, status: newStatus } : t));
        } catch (err) {
            alert("Erreur lors de la mise à jour du statut.");
        }
    };

    if (loading) {
        return (
            <main className="main-content">
                <div className="loading-container">
                    <div className="spinner"></div>
                    <p>Chargement des détails du projet...</p>
                </div>
            </main>
        );
    }

    if (error || !project) {
        return (
            <main className="main-content">
                <div className="error-banner">
                    <p>{error || "Impossible d'accéder au projet."}</p>
                    <button className="btn btn-secondary btn-sm" onClick={onBackToDashboard}>Retour</button>
                </div>
            </main>
        );
    }

    const isOwner = project.owner_id === currentUser.id;

    return (
        <main className="main-content project-details-layout animate-fade-in">
            {/* Header section */}
            <div className="project-detail-header">
                <div className="header-nav-title">
                    <button className="back-btn" onClick={onBackToDashboard} title="Retour au tableau de bord">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="19" y1="12" x2="5" y2="12"></line>
                            <polyline points="12 19 5 12 12 5"></polyline>
                        </svg>
                        <span>Retour</span>
                    </button>
                    <h2>{project.title}</h2>
                </div>
                <button className="btn btn-primary" onClick={() => {
                    setTaskTitle("");
                    setTaskDescription("");
                    setTaskStatus("todo");
                    setTaskFormError(null);
                    setIsCreateTaskOpen(true);
                }}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19"></line>
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                    <span>Ajouter une tâche</span>
                </button>
            </div>

            <div className="project-grid-layout">
                {/* Main area with Kanban board */}
                <div className="kanban-area">
                    {project.description && (
                        <div className="project-desc-panel glass-panel">
                            <p>{project.description}</p>
                        </div>
                    )}
                    <KanbanBoard 
                        tasks={tasks} 
                        onEdit={handleOpenEditTask} 
                        onDelete={handleDeleteTask} 
                        onStatusChange={handleStatusChange} 
                    />
                </div>

                {/* Sidebar with participants management */}
                <aside className="sidebar-area">
                    <div className="glass-panel sidebar-panel">
                        <h3>Participants ({project.participants.length})</h3>
                        
                        {/* Invitation section for owner */}
                        {isOwner && (
                            <form className="add-participant-form" onSubmit={handleAddParticipant}>
                                <label className="form-label" htmlFor="new-part-email">Inviter un collaborateur</label>
                                <div className="add-participant-input-group">
                                    <input 
                                        type="email" 
                                        id="new-part-email"
                                        placeholder="email@exemple.com"
                                        value={participantEmail}
                                        onChange={(e) => {
                                            setParticipantEmail(e.target.value);
                                            setParticipantError(null);
                                            setParticipantSuccess(false);
                                        }}
                                        className="input-field"
                                        disabled={participantLoading}
                                        required
                                    />
                                    <button 
                                        type="submit" 
                                        className="btn btn-primary add-part-btn" 
                                        disabled={participantLoading}
                                        title="Ajouter"
                                    >
                                        {participantLoading ? "..." : "+"}
                                    </button>
                                </div>
                                {participantError && <p className="sidebar-error">{participantError}</p>}
                                {participantSuccess && <p className="sidebar-success">Participant ajouté !</p>}
                            </form>
                        )}

                        {/* List of participants */}
                        <div className="participants-list">
                            {project.participants.map(p => (
                                <div key={p.id} className="participant-item">
                                    <div 
                                        className="participant-avatar"
                                        style={{ 
                                            backgroundColor: p.id === project.owner_id ? "var(--primary)" : "#374151",
                                            marginLeft: 0 
                                        }}
                                    >
                                        {p.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                                    </div>
                                    <div className="participant-details">
                                        <p className="p-name">{p.name} {p.id === project.owner_id && <span className="owner-tag">(Auteur)</span>}</p>
                                        <p className="p-email">{p.email}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </aside>
            </div>

            {/* CREATE TASK MODAL */}
            <Modal isOpen={isCreateTaskOpen} onClose={() => setIsCreateTaskOpen(false)} title="Créer une nouvelle tâche">
                <form onSubmit={handleCreateTask}>
                    {taskFormError && <p className="modal-error-message">{taskFormError}</p>}

                    <div className="form-group">
                        <label className="form-label" htmlFor="new-task-title">Titre de la tâche *</label>
                        <input 
                            type="text" 
                            id="new-task-title"
                            className="input-field"
                            placeholder="ex. Concevoir la base de données"
                            value={taskTitle}
                            onChange={(e) => setTaskTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="new-task-desc">Description</label>
                        <textarea 
                            id="new-task-desc"
                            className="input-field"
                            rows={3}
                            placeholder="Détaillez la réalisation de cette tâche..."
                            value={taskDescription}
                            onChange={(e) => setTaskDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="new-task-status">Statut de départ</label>
                        <select 
                            id="new-task-status"
                            className="input-field"
                            value={taskStatus}
                            onChange={(e) => setTaskStatus(e.target.value)}
                            style={{ cursor: "pointer" }}
                        >
                            <option value="todo">À faire</option>
                            <option value="in_progress">En cours</option>
                            <option value="done">Terminé</option>
                        </select>
                    </div>

                    <div className="modal-footer" style={{ padding: "1rem 0 0 0", borderTop: "none" }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsCreateTaskOpen(false)}>
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={taskSubmitLoading}>
                            {taskSubmitLoading ? "Création..." : "Ajouter"}
                        </button>
                    </div>
                </form>
            </Modal>

            {/* EDIT TASK MODAL */}
            <Modal isOpen={isEditTaskOpen} onClose={() => setIsEditTaskOpen(false)} title="Modifier la tâche">
                <form onSubmit={handleUpdateTask}>
                    {taskFormError && <p className="modal-error-message">{taskFormError}</p>}

                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-task-title">Titre de la tâche *</label>
                        <input 
                            type="text" 
                            id="edit-task-title"
                            className="input-field"
                            value={taskTitle}
                            onChange={(e) => setTaskTitle(e.target.value)}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-task-desc">Description</label>
                        <textarea 
                            id="edit-task-desc"
                            className="input-field"
                            rows={3}
                            value={taskDescription}
                            onChange={(e) => setTaskDescription(e.target.value)}
                        />
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-task-status">Statut</label>
                        <select 
                            id="edit-task-status"
                            className="input-field"
                            value={taskStatus}
                            onChange={(e) => setTaskStatus(e.target.value)}
                            style={{ cursor: "pointer" }}
                        >
                            <option value="todo">À faire</option>
                            <option value="in_progress">En cours</option>
                            <option value="done">Terminé</option>
                        </select>
                    </div>

                    <div className="form-group">
                        <label className="form-label" htmlFor="edit-task-assignee">Assigner à</label>
                        <select 
                            id="edit-task-assignee"
                            className="input-field"
                            value={taskAssigneeId || ""}
                            onChange={(e) => setTaskAssigneeId(e.target.value ? Number(e.target.value) : null)}
                            style={{ cursor: "pointer" }}
                        >
                            <option value="">Non assigné</option>
                            {project.participants.map(p => (
                                <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                        </select>
                    </div>

                    <div className="modal-footer" style={{ padding: "1rem 0 0 0", borderTop: "none" }}>
                        <button type="button" className="btn btn-secondary" onClick={() => setIsEditTaskOpen(false)}>
                            Annuler
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={taskSubmitLoading}>
                            {taskSubmitLoading ? "Mise à jour..." : "Enregistrer"}
                        </button>
                    </div>
                </form>
            </Modal>

            <style>{`
                .project-details-layout {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .project-detail-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .header-nav-title {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }
                .back-btn {
                    background: rgba(255, 255, 255, 0.04);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-md);
                    padding: 0.5rem 0.85rem;
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    cursor: pointer;
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--text-muted);
                    transition: all var(--transition-fast);
                }
                .back-btn:hover {
                    color: var(--text-main);
                    border-color: rgba(255, 255, 255, 0.2);
                    background: rgba(255, 255, 255, 0.08);
                }
                .project-detail-header h2 {
                    font-size: 1.5rem;
                    font-weight: 800;
                    letter-spacing: -0.03em;
                }
                .project-grid-layout {
                    display: grid;
                    grid-template-columns: 1fr 300px;
                    gap: 1.5rem;
                    align-items: start;
                }
                .project-desc-panel {
                    padding: 1.25rem 1.5rem;
                    margin-bottom: 1.5rem;
                    font-size: 0.95rem;
                    line-height: 1.6;
                    color: var(--text-muted);
                    background: rgba(22, 28, 45, 0.3);
                }
                .sidebar-panel {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                }
                .sidebar-panel h3 {
                    font-size: 1.1rem;
                    font-weight: 700;
                    border-bottom: 1px solid var(--border-color);
                    padding-bottom: 0.75rem;
                }
                .add-participant-form {
                    display: flex;
                    flex-direction: column;
                    gap: 0.5rem;
                }
                .add-participant-input-group {
                    display: flex;
                    gap: 0.5rem;
                }
                .add-part-btn {
                    padding: 0 0.85rem;
                    font-size: 1.25rem;
                }
                .sidebar-error {
                    color: #fca5a5;
                    font-size: 0.75rem;
                    margin-top: 0.25rem;
                    line-height: 1.4;
                }
                .sidebar-success {
                    color: var(--success);
                    font-size: 0.75rem;
                    margin-top: 0.25rem;
                    font-weight: 600;
                }
                .participants-list {
                    display: flex;
                    flex-direction: column;
                    gap: 0.85rem;
                    max-height: 400px;
                    overflow-y: auto;
                }
                .participant-item {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                }
                .participant-details {
                    display: flex;
                    flex-direction: column;
                    overflow: hidden;
                }
                .p-name {
                    font-size: 0.875rem;
                    font-weight: 600;
                    color: var(--text-main);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .p-email {
                    font-size: 0.75rem;
                    color: var(--text-muted);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .owner-tag {
                    font-size: 0.7rem;
                    color: var(--primary);
                    font-weight: bold;
                }
                @media (max-width: 960px) {
                    .project-grid-layout {
                        grid-template-columns: 1fr;
                    }
                    .sidebar-area {
                        order: -1; /* Sidebar above Kanban on small screens */
                    }
                }
                @media (max-width: 640px) {
                    .project-detail-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                    }
                    .project-detail-header button {
                        width: 100%;
                    }
                    .header-nav-title {
                        width: 100%;
                        justify-content: space-between;
                    }
                }
            `}</style>
        </main>
    );
};
