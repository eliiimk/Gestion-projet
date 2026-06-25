import React from "react";

interface User {
    id: number;
    name: string;
    email: string;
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

interface TaskCardProps {
    task: Task;
    onEdit: (task: Task) => void;
    onDelete: (taskId: number) => void;
    onStatusChange: (taskId: number, newStatus: string) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
    task,
    onEdit,
    onDelete,
    onStatusChange,
}) => {
    
    const getStatusLabel = (statusStr: string) => {
        switch (statusStr) {
            case "todo": return "À faire";
            case "in_progress": return "En cours";
            case "done": return "Terminé";
            default: return statusStr;
        }
    };

    const getStatusClass = (statusStr: string) => {
        switch (statusStr) {
            case "todo": return "badge-todo";
            case "in_progress": return "badge-in_progress";
            case "done": return "badge-done";
            default: return "";
        }
    };

    return (
        <div className="task-card glass-panel animate-fade-in">
            <div className="task-card-header">
                <span className={`badge ${getStatusClass(task.status)}`}>
                    {getStatusLabel(task.status)}
                </span>
                <div className="task-actions">
                    <button className="task-action-btn" onClick={() => onEdit(task)} title="Modifier la tâche">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                            <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                        </svg>
                    </button>
                    <button className="task-action-btn delete" onClick={() => onDelete(task.id)} title="Supprimer la tâche">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6"></polyline>
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <h4 className="task-title" onClick={() => onEdit(task)}>
                {task.title}
            </h4>
            
            {task.description && (
                <p className="task-description">{task.description}</p>
            )}
            
            <div className="task-card-footer">
                <div className="task-assignee">
                    {task.assigned_user ? (
                        <>
                            <div className="assignee-avatar" title={`Assigné à : ${task.assigned_user.name}`}>
                                {task.assigned_user.name.split(" ").map(n => n[0]).join("").toUpperCase()}
                            </div>
                            <span className="assignee-name">{task.assigned_user.name}</span>
                        </>
                    ) : (
                        <>
                            <div className="assignee-avatar unassigned" title="Non assigné">
                                ?
                            </div>
                            <span className="assignee-name unassigned-text">Non assigné</span>
                        </>
                    )}
                </div>
                
                <div className="task-status-controls">
                    {task.status !== "todo" && (
                        <button 
                            className="status-control-btn" 
                            onClick={() => onStatusChange(task.id, task.status === "done" ? "in_progress" : "todo")}
                            title="Reculer le statut"
                        >
                            ←
                        </button>
                    )}
                    {task.status !== "done" && (
                        <button 
                            className="status-control-btn" 
                            onClick={() => onStatusChange(task.id, task.status === "todo" ? "in_progress" : "done")}
                            title="Avancer le statut"
                        >
                            →
                        </button>
                    )}
                </div>
            </div>

            <style>{`
                .task-card {
                    padding: 1.15rem;
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                    background: rgba(30, 41, 59, 0.25);
                    border-color: rgba(255, 255, 255, 0.05);
                    transition: all var(--transition-fast);
                }
                .task-card:hover {
                    border-color: rgba(255, 255, 255, 0.12);
                    background: rgba(30, 41, 59, 0.4);
                    box-shadow: var(--shadow-md);
                    transform: translateY(-2px);
                }
                .task-card-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .task-actions {
                    display: flex;
                    gap: 0.25rem;
                }
                .task-action-btn {
                    background: transparent;
                    border: none;
                    color: var(--text-muted);
                    cursor: pointer;
                    padding: 0.25rem;
                    border-radius: var(--radius-sm);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    transition: all var(--transition-fast);
                }
                .task-action-btn:hover {
                    color: var(--text-main);
                    background: rgba(255, 255, 255, 0.05);
                }
                .task-action-btn.delete:hover {
                    color: var(--danger);
                    background: var(--danger-light);
                }
                .task-title {
                    font-size: 0.95rem;
                    font-weight: 600;
                    color: var(--text-main);
                    cursor: pointer;
                }
                .task-title:hover {
                    color: var(--primary);
                }
                .task-description {
                    font-size: 0.825rem;
                    color: var(--text-muted);
                    line-height: 1.4;
                    display: -webkit-box;
                    -webkit-line-clamp: 3;
                    -webkit-box-orient: vertical;
                    overflow: hidden;
                }
                .task-card-footer {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-top: 1px solid rgba(255, 255, 255, 0.04);
                    padding-top: 0.75rem;
                    margin-top: 0.25rem;
                }
                .task-assignee {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }
                .assignee-avatar {
                    width: 22px;
                    height: 22px;
                    border-radius: var(--radius-full);
                    background-color: var(--primary);
                    color: #fff;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.55rem;
                    font-weight: 700;
                }
                .assignee-avatar.unassigned {
                    background-color: #374151;
                    color: var(--text-muted);
                }
                .assignee-name {
                    font-size: 0.75rem;
                    font-weight: 500;
                    color: var(--text-main);
                    max-width: 80px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }
                .assignee-name.unassigned-text {
                    color: var(--text-muted);
                }
                .task-status-controls {
                    display: flex;
                    gap: 0.25rem;
                }
                .status-control-btn {
                    background: rgba(255, 255, 255, 0.05);
                    border: 1px solid var(--border-color);
                    color: var(--text-muted);
                    width: 22px;
                    height: 22px;
                    border-radius: var(--radius-sm);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 0.75rem;
                    font-weight: bold;
                    transition: all var(--transition-fast);
                }
                .status-control-btn:hover {
                    color: var(--text-main);
                    background: rgba(255, 255, 255, 0.1);
                    border-color: rgba(255, 255, 255, 0.2);
                }
            `}</style>
        </div>
    );
};
