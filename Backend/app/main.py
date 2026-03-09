
# Entry Point of the app
from fastapi import FastAPI
from .routers import users, auth, todotasks, dashboard, admin, projects, approval
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles


# create an instance

app = FastAPI(
    title="Task management App",
     debug=True,
    tags= ["ToDo Lists"]
)


app.include_router(auth.router)
app.include_router(users.router)
app.include_router(approval.router)
app.include_router(todotasks.router)
app.include_router(projects.router)
app.include_router(dashboard.router)
app.include_router(admin.router)


app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")



app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)