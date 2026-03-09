from fastapi import FastAPI
from pydantic import BaseModel, Field
from datetime import datetime
from typing import List, Optional


app = FastAPI()


#  New timestamp for every task

#Pydantic Models

# Input model (what frontend sends)
class TaskCreate(BaseModel):
    taskName: str  #Frontend should only control the taskname not creation or completed or not
    priority: Optional[str] = "low"
    project_id : Optional[str] = None

# Output model (what backend returns)
class ShowTask(BaseModel):
    taskName: str
    completed: bool = False
    createdAt: datetime = Field(default_factory=datetime.utcnow)

class TaskUpdate(BaseModel):
    taskName: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[str] = None


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    # isApproved: bool=False
    role: str="user"

class ShowUser(BaseModel):
    id: str
    name: str
    email: str
    role:str  #admin/user
    isApproved: bool=False
    tasks: List[ShowTask] = []

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    
class DashBoard(BaseModel):
    totalTasks: int
    completedTasks: int
    pendingTasks: int
    highPriorityTasks: int
    tasks: list

class Login(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: str | None = None
    role: str | None = None
    isApproved: bool | None = None
    user_id: str | None = None

class ProjectCreate(BaseModel):
    # project_id: str => we shouldnt sent it from frontend as Mongodb already generates an _id
    title:str
    priority: Optional[str] = "low"


# Output model (what backend returns)
class ShowProject(BaseModel):
    id: str
    title: str
    priority: str
    completed: bool = False
    createdAt: datetime = Field(default_factory=datetime.utcnow)
    owner_id: str

class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[str] = None


class ProjectTaskCreate(BaseModel):
    title: str
    priority: Optional[str] = "low"


class ApprovalForm(BaseModel):
    name: str
    email: str
    role: str
    image: Optional[str] = None
    message: Optional[str] = None

class NotificationCreate(BaseModel):
    user_id: str
    message: str
    type: Optional[str] = "info"  # info, warning, error
    read: bool = False
    created_at: datetime = Field(default_factory=datetime.utcnow)

class ForgotPasswordRequest(BaseModel):
    email: str

    
class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str