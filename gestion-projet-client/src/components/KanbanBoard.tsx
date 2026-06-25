import React, { useState } from "react";
import { TaskCard } from "./TaskCard";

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

interface KanbanBoardProps {
    tasks: Task[];
    onEdit: (task: Task) => void;
    onDelete: (taskId: number) => void;
    onStatusChange: (taskId: number, newStatus: string) => void;
}

export const KanbanBoard: React.FC<KanbanBoardProps> = ({
    tasks,
    onEdit,
    onDelete,
    onStatusChange,
}) => {
    const [searchQuery, setSearchQuery] = useState("");

    // Filter tasks based on search query
    const filteredTasks = tasks.filter(task => 
        task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (task.description && task.description.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (task.assigned_user && task.assigned_user.name.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const todoTasks = filteredTasks.filter(t => t.status === "todo");
    const inProgressTasks = filteredTasks.filter(t => t.status === "in_progress");
    const doneTasks = filteredTasks.filter(t => t.status === "done");

    return (
        <div className="kanban-container">
            <div className="kanban-toolbar">
                <div className="search-bar">
                    <svg className="search-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="11" cy="11" r="8"></circle>
                        <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    </svg>
                    <input 
                        type="text" 
                        placeholder="Rechercher une tâche, un responsable..." 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="input-field search-input"
                    />
                    {searchQuery && (
                        <button className="clear-search" onClick={() => setSearchQuery("")}>×</button>
                    )}
                </div>
            </div>
            
            <div className="kanban-grid">
                {/* TO DO COLUMN */}
                <div className="kanban-column">
                    <div className="column-header">
                        <div className="column-title-wrapper">
                            <span className="column-indicator todo-indicator"></span>
                            <h3>À faire</h3>
                        </div>
                        <span className="column-count">{todoTasks.length}</span>
                    </div>
                    <div className="column-body">
                        {todoTasks.map(task => (
                            <TaskCard 
                                key={task.id} 
                                task={task} 
                                onEdit={onEdit} 
                                onDelete={onDelete} 
                                onStatusChange={onStatusChange} 
                            />
                        ))}
                        {todoTasks.length === 0 && (
                            <div className="empty-column-placeholder">
                                Aucun élément à faire.
                            </div>
                        )}
                    </div>
                </div>

                {/* IN PROGRESS COLUMN */}
                <div className="kanban-column">
                    <div className="column-header">
                        <div className="column-title-wrapper">
                            <span className="column-indicator in-progress-indicator"></span>
                            <h3>En cours</h3>
                        </div>
                        <span className="column-count">{inProgressTasks.length}</span>
                    </div>
                    <div className="column-body">
                        {inProgressTasks.map(task => (
                            <TaskCard 
                                key={task.id} 
                                task={task} 
                                onEdit={onEdit} 
                                onDelete={onDelete} 
                                onStatusChange={onStatusChange} 
                            />
                        ))}
                        {inProgressTasks.length === 0 && (
                            <div className="empty-column-placeholder">
                                Aucun élément en cours.
                            </div>
                        )}
                    </div>
                </div>

                {/* DONE COLUMN */}
                <div className="kanban-column">
                    <div className="column-header">
                        <div className="column-title-wrapper">
                            <span className="column-indicator done-indicator"></span>
                            <h3>Terminé</h3>
                        </div>
                        <span className="column-count">{doneTasks.length}</span>
                    </div>
                    <div className="column-body">
                        {doneTasks.map(task => (
                            <TaskCard 
                                key={task.id} 
                                task={task} 
                                onEdit={onEdit} 
                                onDelete={onDelete} 
                                onStatusChange={onStatusChange} 
                            />
                        ))}
                        {doneTasks.length === 0 && (
                            <div className="empty-column-placeholder">
                                Aucun élément terminé.
                            </div>
                        )}
                    </div>
                </div>
            </div>

            <style>{`
                .kanban-container {
                    display: flex;
                    flex-direction: column;
                    gap: 1.5rem;
                }
                .kanban-toolbar {
                    display: flex;
                    justify-content: flex-start;
                }
                .search-bar {
                    position: relative;
                    width: 100%;
                    max-width: 400px;
                }
                .search-icon {
                    position: absolute;
                    left: 0.85rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: var(--text-muted);
                    pointer-events: none;
                }
                .search-input {
                    padding-left: 2.25rem;
                    padding-right: 2rem;
                }
                .clear-search {
                    position: absolute;
                    right: 0.75rem;
                    top: 50%;
                    transform: translateY(-50%);
                    background: none;
                    border: none;
                    font-size: 1.25rem;
                    color: var(--text-muted);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .clear-search:hover {
                    color: var(--text-main);
                }
                .kanban-grid {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1.5rem;
                    align-items: start;
                }
                .kanban-column {
                    background-color: rgba(22, 28, 45, 0.4);
                    border: 1px solid var(--border-color);
                    border-radius: var(--radius-lg);
                    display: flex;
                    flex-direction: column;
                    height: 100%;
                    min-height: 500px;
                }
                .column-header {
                    padding: 1.25rem;
                    border-bottom: 1px solid var(--border-color);
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .column-title-wrapper {
                    display: flex;
                    align-items: center;
                    gap: 0.625rem;
                }
                .column-title-wrapper h3 {
                    font-size: 1rem;
                    font-weight: 700;
                    color: var(--text-main);
                }
                .column-indicator {
                    width: 8px;
                    height: 8px;
                    border-radius: var(--radius-full);
                }
                .todo-indicator {
                    background-color: var(--warning);
                    box-shadow: 0 0 8px var(--warning);
                }
                .in-progress-indicator {
                    background-color: var(--primary);
                    box-shadow: 0 0 8px var(--primary);
                }
                .done-indicator {
                    background-color: var(--success);
                    box-shadow: 0 0 8px var(--success);
                }
                .column-count {
                    background-color: rgba(255, 255, 255, 0.05);
                    border: 1px solid var(--border-color);
                    color: var(--text-muted);
                    font-size: 0.75rem;
                    font-weight: 700;
                    padding: 0.15rem 0.5rem;
                    border-radius: var(--radius-sm);
                }
                .column-body {
                    padding: 1.25rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                    flex-grow: 1;
                    min-height: 400px;
                }
                .empty-column-placeholder {
                    border: 1.5px dashed rgba(255, 255, 255, 0.05);
                    border-radius: var(--radius-md);
                    padding: 2rem;
                    text-align: center;
                    color: var(--text-muted);
                    font-size: 0.85rem;
                    font-style: italic;
                    margin-top: 0.5rem;
                }
                @media (max-width: 960px) {
                    .kanban-grid {
                        grid-template-columns: 1fr;
                        gap: 1.25rem;
                    }
                    .kanban-column {
                        min-height: auto;
                    }
                    .column-body {
                        min-height: auto;
                    }
                }
            `}</style>
        </div>
    );
};
