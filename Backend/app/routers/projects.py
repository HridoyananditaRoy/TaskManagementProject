from fastapi import APIRouter, Depends, HTTPException   
from typing import List
from fastapi import HTTPException, status
from ..schemas import TaskCreate, TaskUpdate, ShowTask, ProjectCreate, ShowProject, ProjectUpdate, ProjectTaskCreate
from bson import ObjectId
from datetime import datetime
from ..db import tasks_db, users_db, projects_db
from  ..oauth import get_current_user
from fastapi.encoders import jsonable_encoder

router = APIRouter(
    tags= ["Projects Section"]
)

@router.post("/projects")
async def create_projects(request:ProjectCreate, current_user = Depends(get_current_user)):
    if current_user.role == "user" and not current_user.isApproved:
        raise HTTPException(
             status_code=403,
             detail="User not Approved"
        )
    
    project = {
        "title":request.title,
        "priority" : request.priority.lower(),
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
    
@router.get("/projects")
async def read_projects(current_user = Depends(get_current_user)):

    if current_user.role == "admin":
        projects = projects_db.find()   # Admin sees everything
    else:
        projects = projects_db.find({
            "owner_id": ObjectId(current_user.id)
        })

    project_list = []

    async for project in projects:
         # 🔥 Fetch user who created it
        user = await users_db.find_one({
            "_id": project["owner_id"]
        })

        project["id"] = str(project["_id"])
        project["owner_id"] = str(project["owner_id"])
        project["owner_name"] = user["name"] if user else "Unknown"
        del project["_id"]
        project_list.append(project)

# Dont modify project after appending it
# Del _id before appending to json return
       
    return project_list
  
# @router.get("/projects/{project_id}")
# async def get_project(project_id: str, current_user = Depends(get_current_user)):

#     try:
#         project = await projects_db.find_one({
#             "_id": ObjectId(project_id)
#         })
#     except:
#         raise HTTPException(status_code=400, detail="Invalid ID")

#     if not project:
#         raise HTTPException(status_code=404, detail="Project Not Found")

#     project["id"] = str(project["_id"])
#     return project


# @router.get("/projects/{project_id}/tasks")
# async def get_project_tasks(project_id: str, current_user = Depends(get_current_user)):

#     tasks = await tasks_db.find(
#         {"project_id": ObjectId(project_id)}
#     ).to_list(None)

#     for task in tasks:
#         task["id"] = str(task["_id"])
#         task["project_id"] = str(task["project_id"])
#         task["userId"] = str(task["userId"])
#         del task["_id"]

#     return tasks

@router.post("/projects/{project_id}/tasks")
async def add_task_to_project(
    project_id: str,
    request: ProjectTaskCreate,
    current_user = Depends(get_current_user)
):

        # Check if project exists and belongs to the user (or admin can add to any project)
    if current_user.role == "admin":
        project = await projects_db.find_one({
            "_id": ObjectId(project_id)
        })
    else:
        project = await projects_db.find_one({
            "_id": ObjectId(project_id),
            "owner_id": ObjectId(current_user.id)
        })


    if not project:
        raise HTTPException(status_code=404, detail="Project Not Found")

    task = {
        "title": request.title,
        "priority": request.priority,
        "completed": False,
        "user_id": str(current_user.id),
        "project_id": ObjectId(project_id),
        "createdAt": datetime.utcnow()
    }

    result = await tasks_db.insert_one(task)

    return {
        "id": str(result.inserted_id),
        "title": task["title"],
        "priority": task["priority"],
        "completed": task["completed"],
        "createdAt": task["createdAt"],
        "project_id": str(task["project_id"])
    }

# Get Project With Its Tasks
@router.get("/projects/{project_id}")
async def get_project_with_tasks(
    project_id:str,
    current_user = Depends(get_current_user)
):
    if current_user.role == "admin":
        project = await projects_db.find_one({
            "_id": ObjectId(project_id)
        })
    else:
        project = await projects_db.find_one({
            "_id": ObjectId(project_id),
            "owner_id": ObjectId(current_user.id)
        })

    if not project:
        raise HTTPException(
            status_code=404,
            detail="Project Not Found"
        )
    
    project["id"] = str(project["_id"])
    owner_id = project["owner_id"]   # store before modifying
    project["owner_id"] = str(project["owner_id"])
    del project["_id"]
    
    # Get tasks of this project
    tasks = []
    async for task in tasks_db.find({
        "project_id": ObjectId(project_id)
    }):

        task["id"] = str(task["_id"])
        del task["_id"]
        tasks.append(task)

    project["tasks"] = tasks

    user = await users_db.find_one({
    "_id": owner_id
})

    project["owner_name"] = user["name"] if user else "Unknown"

     #  THIS LINE FIXES ALL ObjectId ISSUES
    return jsonable_encoder(project, custom_encoder={ObjectId: str})


@router.delete("/projects/{project_id}")
async def delete_project(project_id: str, current_user = Depends(get_current_user)):

    project = await projects_db.find_one({
        "_id": ObjectId(project_id)
    })

    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    await projects_db.delete_one({
        "_id": ObjectId(project_id)
    })

    return {"message": "Project deleted successfully"}


@router.delete("/projects/{project_id}/tasks/{task_id}")
async def delete_task(project_id: str, task_id: str, current_user = Depends(get_current_user)):

    task = await tasks_db.find_one({
        "_id": ObjectId(task_id),
        "project_id": ObjectId(project_id)
    })

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    await tasks_db.delete_one({"_id": ObjectId(task_id)})

    return {"message": "Task deleted"}