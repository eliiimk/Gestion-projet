from typing import List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from ..database import get_db
from .. import models, schemas, auth

router = APIRouter(
    prefix="/api/projects",
    tags=["Projects"]
)

@router.post("", response_model=schemas.ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(
    project_in: schemas.ProjectCreate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    new_project = models.Project(
        title=project_in.title,
        description=project_in.description,
        owner_id=current_user.id
    )
    # The owner is automatically added as a participant as well, for ease of listing
    new_project.participants.append(current_user)
    db.add(new_project)
    db.commit()
    db.refresh(new_project)
    return new_project

@router.get("", response_model=List[schemas.ProjectResponse])
def list_projects(
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    # Fetch projects where the user is either the owner or a participant
    # Since we add the owner to participants, checking participants contains current_user is enough,
    # but let's be explicit and check both to be safe
    projects = db.query(models.Project).filter(
        (models.Project.owner_id == current_user.id) | 
        (models.Project.participants.any(id=current_user.id))
    ).all()
    return projects

@router.get("/{project_id}", response_model=schemas.ProjectResponse)
def get_project(
    project_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    
    # Check authorization (must be owner or participant)
    is_participant = db.query(models.Project).filter(
        (models.Project.id == project_id) & 
        ((models.Project.owner_id == current_user.id) | (models.Project.participants.any(id=current_user.id)))
    ).first() is not None

    if not is_participant:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à accéder à ce projet."
        )
    
    return project

@router.put("/{project_id}", response_model=schemas.ProjectResponse)
def update_project(
    project_id: int,
    project_in: schemas.ProjectUpdate,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le propriétaire du projet peut le modifier."
        )
    
    if project_in.title is not None:
        project.title = project_in.title
    if project_in.description is not None:
        project.description = project_in.description
        
    db.commit()
    db.refresh(project)
    return project

@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(
    project_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le propriétaire du projet peut le supprimer."
        )
    
    db.delete(project)
    db.commit()
    return None

@router.post("/{project_id}/participants", response_model=schemas.UserResponse, status_code=status.HTTP_201_CREATED)
def add_participant(
    project_id: int,
    participant_in: schemas.AddParticipantRequest,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    
    # Only owner can add participants
    if project.owner_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Seul le propriétaire du projet peut ajouter des participants."
        )
    
    # Find user to add
    user_to_add = db.query(models.User).filter(models.User.email == participant_in.email).first()
    if not user_to_add:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Aucun utilisateur trouvé avec l'adresse email : {participant_in.email}"
        )
    
    # Check if user is already a participant
    if user_to_add in project.participants:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cet utilisateur participe déjà au projet."
        )
    
    project.participants.append(user_to_add)
    db.commit()
    return user_to_add

@router.get("/{project_id}/participants", response_model=List[schemas.UserResponse])
def list_participants(
    project_id: int,
    current_user: models.User = Depends(auth.get_current_user),
    db: Session = Depends(get_db)
):
    project = db.query(models.Project).filter(models.Project.id == project_id).first()
    if not project:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Projet non trouvé."
        )
    
    # Check auth: user must be owner or participant to see the participants list
    is_authorized = (project.owner_id == current_user.id) or (current_user in project.participants)
    if not is_authorized:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Vous n'êtes pas autorisé à voir les participants de ce projet."
        )
    
    return project.participants
