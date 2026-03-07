from fastapi import APIRouter, Depends
from ..db import tasks_db
from ..schemas import DashBoard
from ..oauth import get_current_user

router = APIRouter(
    prefix="/dashboard",
    tags=["Dashboard"]
)

# Instead of writing every call , done all in one call -> For efficiency
@router.get("/stats", response_model=DashBoard)
async def get_dashboard_stats(current_user=Depends(get_current_user)):
    total = await tasks_db.count_documents({
        "user_id":current_user.id
    })
    completed = await tasks_db.count_documents({
        "user_id":current_user.id,
        "completed":True
    })

     # Pending tasks
    pending = await tasks_db.count_documents({
        "user_id": current_user.id,
        "completed": False
    })

    # High priority tasks
    high = await tasks_db.count_documents({
        "user_id": current_user.id,
        "priority": "high"
    })

    # Get all tasks for overview
    all_tasks_cursor = tasks_db.find({
        "user_id": current_user.id
    })

    all_tasks = []
    async for task in all_tasks_cursor:
        task["_id"] = str(task["_id"])  # convert ObjectId to string
        if task.get("project_id"):
            task["project_id"] = str(task["project_id"])

        if task.get("userId"):
            task["userId"] = str(task["userId"])

        all_tasks.append(task)

    return {
   "totalTasks": total,
   "completedTasks": completed,
   "pendingTasks": pending,
   "highPriorityTasks": high,
   "tasks": all_tasks
}