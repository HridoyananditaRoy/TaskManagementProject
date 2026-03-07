from fastapi import APIRouter, Depends   
from typing import List
from fastapi import HTTPException, status
from ..schemas import TaskCreate, TaskUpdate, ShowTask
from bson import ObjectId
from datetime import datetime
from ..db import tasks_db, users_db, projects_db
from  ..oauth import get_current_user



router = APIRouter(
    tags= ["ToDo Lists"]
)

@router.post("/add", status_code=status.HTTP_201_CREATED)
async def add_tasks(request: TaskCreate,  current_user = Depends(get_current_user) ):

    priority = request.priority or "low"
    priority = priority.strip().lower()

    priority = priority.strip().lower()
   
    task = {
    #    Who decides completed? 👉 Frontend decides, backend only saves.
        "title": request.taskName,
        "priority" : priority,
        "project_id": ObjectId(request.project_id) if request.project_id else None,
        "completed": False,
        "createdAt": datetime.utcnow(),
        "user_id": str(current_user.id )
    }

    result = await tasks_db.insert_one(task)


    return {
        "id": str(result.inserted_id),
        "title": task["title"],
         "priority": task["priority"],
        "project_id": str(task["project_id"]) if task["project_id"] else None,
        # Backend does not auto-update fields unless you explicitly tell it to.
        # Now its false but it gets updated when user chnages it
        "completed": task["completed"], 
        "createdAt": task["createdAt"],
    }
# --------------------------------------------------------------------------------

# Action	           completed value
# Task created	        false
# User clicks checkbox	frontend sends update
# Backend updates DB	true
# Page refresh	        still true
# ------------------------------------------------------------------------------

@router.get("/get")
# Fetch only logged in users usin  current_user = Depends(get_current_user)
async def get_all_tasks( current_user = Depends(get_current_user)):
    tasks = []
    async for task in tasks_db.find({"user_id": str(current_user.id),
                                        "project_id": None}):  # Fetch only tasks without a project
        # task.pop("_id")   # remove MongoDB ObjectId
        task["id"] = str(task["_id"])
        del task["_id"] 

        tasks.append(task)
    return tasks



# -------------------------------------------------------------------------------
# get_current_user does NOT return a string
# It returns a user object
# You named it user_id →  confusing + incorrect
# MongoDB query then compares:  "user_id": user_id   # user_id is actually a USER OBJECT
#  This will never match
# -------------------------------------------------------------------------------


@router.get("/get/{id}")
async def get_single_tasks(id: str, current_user: str = Depends(get_current_user)):
    task = await tasks_db.find_one(
      {  "_id": ObjectId(id),
        "user_id": str(current_user.id)})

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    task["id"] = str(task["_id"])
    del task["_id"]

    return task
    
    #  JWT only tells WHO the user is
#  MongoDB must store WHICH DATA belongs to WHO


# @router.patch("/update/{id}")
# async def update_task(id: str, request: TaskUpdate,  current_user = Depends(get_current_user)):
#     # Update both completed and taskName
#     result = await tasks_db.update_one(
#         {"_id": ObjectId(id), "user_id": current_user.id},
#         {"$set": {"completed": request.completed, "taskName": request.taskName,   "priority": request.priority}}
#     )

#     if result.matched_count == 0:
#          raise HTTPException(status_code=404, detail="Task not found")

#     return {"message": "Task updated successfully"}
@router.patch("/update/{id}")
async def update_task(
    id: str,
    request: TaskUpdate,
    current_user = Depends(get_current_user)
):
    update_data = {}

    if request.taskName is not None:
        # support both naming conventions: taskName and title
        update_data["title"] = request.taskName

    if request.completed is not None:
        update_data["completed"] = request.completed

    if request.priority is not None:
        update_data["priority"] = request.priority.lower()

    # Match documents that use either `user_id` (string) or `userId` (ObjectId)
    filter_query = {
        "_id": ObjectId(id),
        "$or": [
            {"user_id": str(current_user.id)},
            {"userId": ObjectId(current_user.id)}
        ]
    }

    result = await tasks_db.update_one(
       filter_query,
        {"$set": update_data}
    )

    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Task not found")

    return {"message": "Task updated successfully"}

@router.delete("/delete/{id}")
async def delete_tasks(id: str,  current_user = Depends(get_current_user)):
    # Allow deletion for tasks that store user as `user_id` (string) or `userId` (ObjectId)
    filter_query = {
        "_id": ObjectId(id),
        "$or": [
            {"user_id": str(current_user.id)},
            {"userId": ObjectId(current_user.id)}
        ]
    }

    result = await tasks_db.find_one_and_delete(filter_query)
    if result:
         return {"message":"Task deleted successfully"}
    else:
        return {"message":"Task not found"}
 
