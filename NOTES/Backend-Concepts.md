# Backend Concepts in Depth

## FastAPI Fundamentals

### What is FastAPI?
FastAPI is a modern Python web framework for building APIs quickly with:
- Automatic validation using Pydantic
- Auto-generated API documentation
- Async/await support for high performance
- Type hints for better coding experience

### Basic API Structure

```python
from fastapi import FastAPI

app = FastAPI()

@app.get("/")
async def root():
    return {"message": "Hello World"}
```

**Running:**
```bash
uvicorn app.main:app --reload
# Visits http://localhost:8000
# Auto-generated docs: http://localhost:8000/docs
```

---

## HTTP Methods Deep Dive

### GET: Retrieve Data
```python
@app.get("/tasks")
async def get_tasks():
    return {"tasks": [...]}
```
**No body. Via query params or URL path.**

### POST: Create Data
```python
@app.post("/tasks")
async def create_task(task: TaskCreate):
    # task is auto-validated against TaskCreate model
    new_task = save_to_db(task)
    return new_task
```
**Data in request body. Returns created resource.**

### PATCH: Partial Update
```python
@app.patch("/tasks/{id}")
async def update_task(id: str, task_update: TaskUpdate):
    # Only update provided fields
    updated = db.find_one_and_update(
        {"_id": ObjectId(id)},
        {"$set": task_update.dict(exclude_unset=True)}
    )
    return updated
```
**Update only specified fields.**

### DELETE: Remove Data
```python
@app.delete("/tasks/{id}")
async def delete_task(id: str):
    deleted = db.find_one_and_delete({"_id": ObjectId(id)})
    return {"message": "Deleted"}
```
**No body. Returns confirmation.**

---

## Path Parameters vs Query Parameters

### Path Parameters (RESTful)
```python
@app.get("/tasks/{task_id}")
async def get_task(task_id: str):  # Required
    # /tasks/123 → task_id = "123"
```

### Query Parameters (Optional)
```python
@app.get("/tasks")
async def list_tasks(skip: int = 0, limit: int = 10):
    # /tasks?skip=5&limit=20
```

### Mixed
```python
@app.get("/users/{user_id}/tasks")
async def get_user_tasks(
    user_id: str,  # Path parameter
    completed: bool = None,  # Query parameter (optional)
    skip: int = 0
):
    # /users/123/tasks?completed=true&skip=5
```

---

## Pydantic Models

### Input Models (Request Body)
```python
class TaskCreate(BaseModel):
    taskName: str  # Required
    priority: Optional[str] = "low"  # Optional with default
    project_id: Optional[str] = None
```

### Output Models (Response)
```python
class TaskResponse(BaseModel):
    id: str
    title: str
    completed: bool
    createdAt: datetime
```

### Validation Examples
```python
class TaskCreate(BaseModel):
    taskName: str  # Must be string, required
    priority: str  # Must be one of these
    description: Optional[str] = None  # Can be null
    tags: List[str] = []  # Array of strings, default empty

# Validation automatically happens:
# POST /add {"taskName": 123}  ← ERROR: taskName must be string
# POST /add {}  ← ERROR: taskName required
# POST /add {"taskName": "Task", "priority": "invalid"}  ← Takes it (no enum check)
```

### Nested Models
```python
class Address(BaseModel):
    street: str
    city: str

class User(BaseModel):
    name: str
    address: Address  # Nested model

# Request:
{
  "name": "John",
  "address": {
    "street": "Main St",
    "city": "NYC"
  }
}
```

---

## Dependency Injection

### What is it?
Providing dependencies to functions instead of creating them inside.

### Simple Example
```python
def get_current_user(token: str = Header(...)) -> User:
    # Validate token, return user
    return verify_and_get_user(token)

@app.get("/profile")
async def get_profile(current_user: User = Depends(get_current_user)):
    # current_user is automatically provided by dependency
    return {"user": current_user}
```

**How it works:**
1. FastAPI sees `Depends(get_current_user)`
2. Calls `get_current_user()`
3. Uses result as parameter
4. If error raised, returns error response

### Database Connection
```python
async def get_db():
    # Setup
    db = AsyncIOMotorClient().task_management
    try:
        yield db  # Provide to route
    finally:
        # Cleanup
        pass

@app.get("/tasks")
async def get_tasks(db = Depends(get_db)):
    # db is provided, use it
    return await db.tasks_db.find().to_list(None)
```

---

## Async/Await

### What is Async?
Allow multiple requests to be handled concurrently. While waiting for database, server can handle other requests.

```python
# Synchronous (blocking)
def sync_get_user(user_id):
    user = db.find_one({"_id": user_id})  # Wait here
    return user

# Asynchronous (non-blocking)
async def async_get_user(user_id):
    user = await db.find_one({"_id": user_id})  # Don't block
    return user
```

### async/await Syntax
```python
@app.get("/data")
async def get_data():
    # Must use await with async operations
    result = await some_async_operation()
    return result

# Can't use await outside async function
@app.get("/data2")
def get_data2():
    # This works but blocks other requests
    result = sync_operation()
    return result
```

### Concurrent Operations
```python
import asyncio

@app.get("/dashboard")
async def get_dashboard():
    # Wait for all simultaneously (not sequentially)
    tasks, projects, stats = await asyncio.gather(
        fetch_tasks(),
        fetch_projects(),
        fetch_stats()
    )
    return {"tasks": tasks, "projects": projects, "stats": stats}
```

---

## MongoDB with Motor (Async)

### Connection
```python
from motor.motor_asyncio import AsyncIOMotorClient

client = AsyncIOMotorClient("mongodb://localhost:27017")
db = client.task_management
tasks_db = db.tasks
users_db = db.users
```

### CRUD Operations

**Create:**
```python
result = await tasks_db.insert_one({
    "title": "Buy milk",
    "priority": "high",
    "completed": False,
    "createdAt": datetime.utcnow()
})
return {"_id": str(result.inserted_id)}
```

**Read:**
```python
# One
task = await tasks_db.find_one({"_id": ObjectId(id)})

# Many
tasks = await tasks_db.find({}).to_list(100)
tasks = await tasks_db.find({"completed": True}).to_list(None)

# Count
count = await tasks_db.count_documents({})

# Findall with filter
cursor = tasks_db.find({"user_id": user_id})
tasks = await cursor.to_list(length=None)
```

**Update:**
```python
# Partial update
result = await tasks_db.find_one_and_update(
    {"_id": ObjectId(id)},
    {"$set": {"completed": True}},
    return_document=ReturnDocument.AFTER
)

# Full replace
result = await tasks_db.replace_one(
    {"_id": ObjectId(id)},
    new_document
)
```

**Delete:**
```python
result = await tasks_db.find_one_and_delete({"_id": ObjectId(id)})

# Multiple
result = await tasks_db.delete_many({"completed": True})
```

---

## Authentication with JWT

### Creating JWT Token
```python
from datetime import datetime, timedelta
from jose import JWTError, jwt

SECRET_KEY = "your-secret-key"
ALGORITHM = "HS256"

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt
```

### Verifying JWT Token
```python
def verify_token(token: str):
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email = payload.get("sub")
        if email is None:
            raise Exception("Invalid token")
        return email
    except JWTError:
        raise Exception("Token expired or invalid")
```

### OAuth2 with Password Bearer
```python
from fastapi.security import OAuth2PasswordBearer

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

@app.get("/profile")
async def get_profile(token: str = Depends(oauth2_scheme)):
    email = verify_token(token)  # Verify and extract email
    user = await users_db.find_one({"email": email})
    return user
```

---

## Error Handling

### HTTP Exceptions
```python
from fastapi import HTTPException

raise HTTPException(
    status_code=404,
    detail="Task not found"
)

raise HTTPException(
    status_code=401,
    detail="Invalid credentials"
)

raise HTTPException(
    status_code=403,
    detail="Not authorized to perform this action"
)
```

### Try-Catch
```python
@app.post("/tasks")
async def create_task(task: TaskCreate):
    try:
        result = await tasks_db.insert_one(task.dict())
        return {"_id": str(result.inserted_id)}
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error creating task: {str(e)}"
        )
```

### Validation Errors (Automatic)
```python
# Pydantic automatically validates:
@app.post("/tasks")
async def create_task(task: TaskCreate):
    # If invalid JSON or missing required field
    # Returns 422 Unprocessable Entity automatically
    return {"_id": "..."}
```

---

## CORS Setup

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # Frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**This allows frontend to make requests to backend.**

---

## Routers (Organizing Code)

```python
# routers/tasks.py
from fastapi import APIRouter

router = APIRouter(prefix="/todotasks", tags=["Tasks"])

@router.post("/add")
async def create_task(task: TaskCreate):
    return await tasks_db.insert_one(task.dict())

@router.get("/get")
async def list_tasks():
    return await tasks_db.find({}).to_list(None)

# main.py
from routers import tasks

app = FastAPI()
app.include_router(tasks.router)

# Now routes are /todotasks/add, /todotasks/get, etc.
```

---

## Middleware

Custom code that runs before/after each request.

```python
@app.middleware("http")
async def log_requests(request, call_next):
    print(f"Request: {request.method} {request.url.path}")
    response = await call_next(request)
    print(f"Response: {response.status_code}")
    return response
```

---

## Testing Your API

### Using FastAPI Swagger UI
1. Run server: `uvicorn app.main:app --reload`
2. Go to `http://localhost:8000/docs`
3. Click any endpoint to test it
4. Fill in parameters and see response

### Using Postman or Curl
```bash
# GET
curl http://localhost:8000/get

# POST with JSON
curl -X POST http://localhost:8000/add \
  -H "Content-Type: application/json" \
  -d '{"taskName": "Buy milk", "priority": "high"}'

# With JWT Token
curl http://localhost:8000/profile \
  -H "Authorization: Bearer your_token_here"
```
