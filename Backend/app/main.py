
# Entry Point of the app
from fastapi import FastAPI
from .routers import users, auth, todotasks
from fastapi.middleware.cors import CORSMiddleware
from .routers import dashboard
# create an instance

app = FastAPI(
    title="Task management App",
     debug=True,
    tags= ["ToDo Lists"]
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(todotasks.router)
app.include_router(dashboard.router)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # React dev server
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
