from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(
    tags=["Tasks"]
)

# Helper function to check project access
def check_project_access(project_id: int, user_id: int, db: Session) -> models.Project:
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    is_participant = (project.owner_id == user_id) or (
        db.query(models.Project).filter(
            (models.Project.id == project_id) & 
            (models.Project.participants.any(id=user_id))
        ).first() is not None
    )
    if not is_participant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'avez pas accès à ce projet."
        )
    return project

@router.post("/api/projects/{project_id}/tasks", response_model=schemas.TaskResponse, status_code=status.HTTP_201_CREATED)
def create_task(
    project_id: int,
    task_in: schemas.TaskCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    check_project_access(project_id, current_user.id, db)
    
    if task_in.status not in ["todo", "in_progress", "done"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Statut invalide. Les statuts valides sont : 'todo', 'in_progress', 'done'."
        )

    new_task = models.Task(
        title=task_in.title,
        description=task_in.description,
        status=task_in.status,
        project_id=project_id
    )
    db.add(new_task)
    db.commit()
    db.refresh(new_task)
    return new_task

@router.get("/api/projects/{project_id}/tasks", response_model=List[schemas.TaskResponse])
def list_tasks(
    project_id: int,
    status_filter: Optional[str] = Query(None, alias="status"),
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    check_project_access(project_id, current_user.id, db)
    
    query = db.query(models.Task).filter(models.Task.project_id == project_id)
    if status_filter:
        if status_filter not in ["todo", "in_progress", "done"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Statut invalide. Les statuts valides sont : 'todo', 'in_progress', 'done'."
            )
        query = query.filter(models.Task.status == status_filter)
        
    return query.all()

@router.get("/api/tasks/{task_id}", response_model=schemas.TaskResponse)
def get_task(
    task_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tâche non trouvée."
        )
    
    check_project_access(task.project_id, current_user.id, db)
    return task

@router.put("/api/tasks/{task_id}", response_model=schemas.TaskResponse)
def update_task(
    task_id: int,
    task_in: schemas.TaskUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tâche non trouvée."
        )
    
    project = check_project_access(task.project_id, current_user.id, db)
    
    if task_in.status is not None:
        if task_in.status not in ["todo", "in_progress", "done"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Statut invalide. Les statuts valides sont : 'todo', 'in_progress', 'done'."
            )
        task.status = task_in.status
        
    if task_in.title is not None:
        task.title = task_in.title
        
    if task_in.description is not None:
        task.description = task_in.description
        
    if task_in.assigned_user_id is not None:
        # Check if the user is a participant of the project
        assigned_user = db.query(models.User).filter(models.User.id == task_in.assigned_user_id).first()
        if not assigned_user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Utilisateur assigné non trouvé."
            )
        
        # Verify user is a project participant (or the owner)
        is_participant = (project.owner_id == assigned_user.id) or (
            db.query(models.Project).filter(
                (models.Project.id == project.id) & 
                (models.Project.participants.any(id=assigned_user.id))
            ).first() is not None
        )
        if not is_participant:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="L'utilisateur assigné doit être participant du projet."
            )
        
        task.assigned_user_id = task_in.assigned_user_id
    elif "assigned_user_id" in task_in.dict(exclude_unset=True) and task_in.assigned_user_id is None:
        # Clear assignment
        task.assigned_user_id = None
        
    db.commit()
    db.refresh(task)
    return task

@router.delete("/api/tasks/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_task(
    task_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    task = db.query(models.Task).filter(models.Task.id == task_id).first()
    if not task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Tâche non trouvée."
        )
    
    check_project_access(task.project_id, current_user.id, db)
    
    db.delete(task)
    db.commit()
    return None
