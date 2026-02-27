from fastapi import APIRouter, Depends, HTTPException   
from typing import List
from fastapi import HTTPException, status
from ..schemas import TaskCreate, TaskUpdate, ShowTask, ProjectCreate, ShowProject, ProjectUpdate
from bson import ObjectId
from datetime import datetime
from ..db import tasks_db, users_db, projects_db
from  ..oauth import get_current_user

router = APIRouter(
    prefix="/projects",
    tags= ["Projects Section"]
)

@router.post("/")
async def create_projects(request:ProjectCreate, current_user = Depends(get_current_user)):
    if current_user.role != "admin" and not current_user.isApproved:
        raise HTTPException(
             status_code=403,
             detail="User not Approved"
        )
    
    project = {
        "title":request.title,
        "priority" : request.priority,
        "completed": False,
        "owner_id": ObjectId(current_user.id),
        "createdAt":datetime.utcnow()
    }

    result = await projects_db.insert_one(project)


    return {
        "id": str(result.inserted_id),
        "title": project["title"],
        "priority": project["priority"],
        # Backend does not auto-update fields unless you explicitly tell it to.
        # Now its false but it gets updated when user chnages it
        "completed": project["completed"], 
        "createdAt": project["createdAt"],
    }
    
@router.get("/")
async def read_projects( current_user = Depends(get_current_user)):
    projects = projects_db.find({"owner_id":ObjectId(current_user.id)}) #find dont use await

    project_list = []
    async for project in projects:
       project["id"] = str(project["_id"]),
       project["owner_id"] = str(project["owner_id"])
       del project["_id"]
       project_list.append(project)
# Dont modify project after appending it
# Del _id before appending to json return
       
    return project_list
  