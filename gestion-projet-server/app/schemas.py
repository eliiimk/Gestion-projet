from typing import List, Optional
from pydantic import BaseModel, EmailStr

# --- USER SCHEMAS ---
class UserBase(BaseModel):
    email: EmailStr
    name: str

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int

    class Config:
        from_attributes = True

# --- AUTH SCHEMAS ---
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    user_id: Optional[int] = None
    email: Optional[str] = None

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

# --- TASK SCHEMAS ---
class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    status: str = "todo"  # "todo", "in_progress", "done"

class TaskCreate(TaskBase):
    pass

class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[str] = None
    assigned_user_id: Optional[int] = None

class TaskResponse(TaskBase):
    id: int
    project_id: int
    assigned_user_id: Optional[int] = None
    assigned_user: Optional[UserResponse] = None

    class Config:
        from_attributes = True

# --- PROJECT SCHEMAS ---
class ProjectBase(BaseModel):
    title: str
    description: Optional[str] = None

class ProjectCreate(ProjectBase):
    pass

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None

class ProjectResponse(ProjectBase):
    id: int
    owner_id: int
    owner: UserResponse
    participants: List[UserResponse] = []

    class Config:
        from_attributes = True

# --- PARTICIPANT SCHEMAS ---
class AddParticipantRequest(BaseModel):
    email: EmailStr
