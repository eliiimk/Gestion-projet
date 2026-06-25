import React from "react";

interface Project {
    id: number;
    title: string;
    description: string;
    owner_id: number;
    owner: { id: number; name: string; email: string };
    participants: Array<{ id: number; name: string; email: string }>;
}

interface ProjectCardProps {
    project: Project;
    currentUserId: number;
    onView: (projectId: number) => void;
    onEdit?: (project: Project) => void;
    onDelete?: (projectId: number) => void;
}

export const ProjectCard: React.FC<ProjectCardProps> = ({
    project,
    currentUserId,
    onView,
    onEdit,
    onDelete,
}) => {
    const isOwner = project.owner_id === currentUserId;
    
    // Truncate description if too long
    const truncatedDescription = project.description && project.description.length > 120
        ? project.description.substring(0, 120) + "..."
        : project.description || "Aucune description fournie.";

    return (
        <div className="project-card glass-panel animate-fade-in">
            <div className="project-card-header">
                <div className="project-header-left">
                    <h3 onClick={() => onView(project.id)} className="project-title-link">
                        {project.title}
                    </h3>
                    <span className={`owner-badge ${isOwner ? "badge-owner" : "badge-collab"}`}>
                        {isOwner ? "Propriétaire" : "Collaborateur"}
                    </span>
                </div>
                {isOwner && (onEdit || onDelete) && (
                    <div className="project-actions">
                        {onEdit && (
                            <button className="action-btn edit-btn" onClick={() => onEdit(project)} title="Modifier le projet">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                    <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                                </svg>
                            </button>
                        )}
                        {onDelete && (
                            <button className="action-btn delete-btn" onClick={() => onDelete(project.id)} title="Supprimer le projet">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="3 6 5 6 21 6"></polyline>
                                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                                </svg>
                            </button>
                        )}
                    </div>
                )}
            </div>
            
            <p className="project-description">{truncatedDescription}</p>
            
            <div className="project-card-footer">
                <div className="participants-stack">
                    {project.participants && project.participants.slice(0, 4).map((p) => (
                        <div 
                            key={p.id} 
                            className="participant-avatar" 
                            title={`${p.name} (${p.email})`}
                            style={{ 
                                backgroundColor: p.id === project.owner_id ? "var(--primary)" : "#374151" 
                            }}
                        >
                            {p.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                        </div>
                    ))}
                    {project.participants && project.participants.length > 4 && (
                        <div className="participant-avatar-more" title={`${project.participants.length - 4} autres participants`}>
                            +{project.participants.length - 4}
                        </div>
                    )}
                    {(!project.participants || project.participants.length === 0) && (
                        <span className="no-participants">Aucun participant</span>
                    )}
                </div>
                
                <button className="btn btn-secondary btn-sm" onClick={() => onView(project.id)}>
                    Ouvrir
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="12 5 19 12 12 19"></polyline>
                    </svg>
                </button>
            </div>

            <style>{`
                .project-card {
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    transition: transform var(--transition-fast), border-color var(--transition-fast), box-shadow var(--transition-fast);
                    position: relative;
                    overflow: hidden;
                }
                .project-card::before {
                    content: '';
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 4px;
                    height: 100%;
                    background: ${isOwner ? 'linear-gradient(to bottom, var(--primary), var(--accent))' : 'linear-gradient(to bottom, #475569, #334155)'};
                }
                .project-card:hover {
                    transform: translateY(-4px);
                    border-color: rgba(255, 255, 255, 0.15);
                    box-shadow: var(--shadow-lg), 0 0 20px rgba(99, 102, 241, 0.05);
                }
                .project-card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                }
                .project-header-left {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }
                .project-title-link {
                    font-size: 1.15rem;
                    font-weight: 700;
                    cursor: pointer;
                    color: var(--text-main);
                    transition: color var(--transition-fast);
                }
                .project-title-link:hover {
                    color: var(--primary);
                }
                .owner-badge {
                    display: inline-block;
                    font-size: 0.7rem;
                    font-weight: 700;
                    padding: 0.15rem 0.4rem;
                    border-radius: var(--radius-sm);
                    text-transform: uppercase;
                    width: fit-content;
                }
                .badge-owner {
                    background-color: var(--primary-light);
                    color: var(--primary);
                    border: 1px solid rgba(99, 102, 241, 0.2);
                }
                .badge-collab {
                    background-color: rgba(148, 163, 184, 0.1);
                    color: #cbd5e1;
                    border: 1px solid rgba(148, 163, 184, 0.2);
                }
                .project-actions {
                    display: flex;
                    gap: 0.5rem;
                }
                .action-btn {
                    background: rgba(255, 255, 255, 0.03);
                    border: 1px solid var(--border-color);
                    color: var(--text-muted);
                    padding: 0.4rem;
                    border-radius: var(--radius-sm);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all var(--transition-fast);
                }
                .action-btn:hover {
                    color: var(--text-main);
                    background: rgba(255, 255, 255, 0.08);
                }
                .delete-btn:hover {
                    color: var(--danger);
                    border-color: rgba(239, 68, 68, 0.2);
                    background: var(--danger-light);
                }
                .project-description {
                    font-size: 0.9rem;
                    line-height: 1.5;
                    color: var(--text-muted);
                    flex-grow: 1;
                }
                .project-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px solid var(--border-color);
                    padding-top: 1rem;
                    margin-top: 0.5rem;
                }
                .participants-stack {
                    display: flex;
                    align-items: center;
                }
                .participant-avatar {
                    width: 28px;
                    height: 28px;
                    border-radius: var(--radius-full);
                    border: 2px solid var(--bg-surface-solid);
                    color: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.65rem;
                    font-weight: 700;
                    margin-left: -8px;
                }
                .participant-avatar:first-child {
                    margin-left: 0;
                }
                .participant-avatar-more {
                    width: 28px;
                    height: 28px;
                    border-radius: var(--radius-full);
                    border: 2px solid var(--bg-surface-solid);
                    background-color: #1f2937;
                    color: var(--text-muted);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.65rem;
                    font-weight: 700;
                    margin-left: -8px;
                }
                .no-participants {
                    font-size: 0.8rem;
                    color: var(--text-muted);
                    font-style: italic;
                }
            `}</style>
        </div>
    );
};
