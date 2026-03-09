# Imports MongoDB async driver
from motor.motor_asyncio import AsyncIOMotorClient

# Connects to local MongoDB
MONGO_URL = "mongodb://localhost:27017"

client = AsyncIOMotorClient(MONGO_URL)
db = client.task_management

tasks_db = db.tasks_db
users_db= db.users_db
projects_db = db.projects_db
approvals_db = db.approvals_db
notifications_db = db.notifications_db
