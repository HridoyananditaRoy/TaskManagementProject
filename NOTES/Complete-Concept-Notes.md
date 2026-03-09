# Task Management Application - Complete Concept Notes

## Table of Contents
1. [Core Architecture](#core-architecture)
2. [Frontend Concepts](#frontend-concepts)
3. [Backend Concepts](#backend-concepts)
4. [Database Concepts](#database-concepts)
5. [Authentication & Security](#authentication--security)
6. [API Concepts](#api-concepts)
7. [Data Flow Patterns](#data-flow-patterns)
8. [Design Patterns](#design-patterns)
9. [Best Practices](#best-practices)
10. [Key Features Explained](#key-features-explained)

---

## Core Architecture

### What is a Full-Stack Application?
A full-stack app has three layers:
- **Frontend (Presentation Layer)**: What users see and interact with (React in a browser)
- **Backend (Business Logic Layer)**: Server that processes requests, enforces rules, manages data
- **Database (Data Storage Layer)**: Persistent storage (MongoDB)

### Client-Server Model
```
User → Browser (Frontend) → HTTP Request → Server (Backend) → Database
                                         ← HTTP Response ←
```

**How it works:**
- Browser sends HTTP requests (GET, POST, PATCH, DELETE)
- Server processes the request
- Server queries/updates database
- Server sends back JSON response
- Browser receives and displays data

### Synchronous vs Asynchronous
- **Synchronous**: User clicks, waits for response (blocking)
- **Asynchronous**: User clicks, app continues working, updates when response arrives (non-blocking)
  - This app uses async/await in both frontend and backend

---

## Frontend Concepts

### React
**What:** A JavaScript library for building interactive UIs with reusable components.

**Key Principles:**
1. **Component-Based**: Divide UI into small, reusable pieces
2. **State Management**: Components can "remember" data (useState)
3. **Re-render on State Change**: When state changes, UI automatically updates
4. **Declarative**: Say WHAT you want, not HOW to do it

### JSX (JavaScript XML)
```javascript
// JSX (looks like HTML)
const greeting = <h1>Hello {name}</h1>;

// Gets compiled to JavaScript
const greeting = React.createElement('h1', null, `Hello ${name}`);
```

### Hooks
**What:** Functions that let you "hook into" React features.

**Key Hooks in This App:**

1. **useState**: Manage component state
```javascript
const [tasks, setTasks] = useState([]);
// tasks = current value
// setTasks = function to update it
```

2. **useEffect**: Run code when component mounts/updates
```javascript
useEffect(() => {
  // This runs when component first loads
  fetchTasks();
}, []); // Empty array = run once on mount
```

3. **useContext**: Access global state
```javascript
const { darkMode, toggleTheme } = useContext(ThemeContext);
// Access theme across entire app without prop drilling
```

### React Router
**What:** Library for navigation in single-page applications (SPAs).

**Key Concepts:**
- **Routes**: Define which component to show for each URL
- **Protected Routes**: Only show if user is authenticated
- **Nested Routes**: Routes inside routes (Outlet)
- **Dynamic Routes**: `/projects/:project_id` where `:project_id` is a parameter

```javascript
<Route path="/admin" element={<AdminDashboard />}>
  <Route index element={<Statistics />} />
  <Route path="tasks" element={<AdminTasks />} />
</Route>
// User can visit: /admin (shows Statistics) or /admin/tasks
```

### Component Lifecycle
Every React component goes through:
1. **Mount**: Component is created and inserted into DOM
2. **Update**: State or props change, component re-renders
3. **Unmount**: Component is removed from DOM

### Props vs State
- **Props**: Data passed FROM parent TO child (read-only, one-way)
- **State**: Data owned BY the component, can be changed (triggers re-render)

### Controlled Components
Form inputs are "controlled" by React state:
```javascript
<input 
  value={taskName}  // Controlled by state
  onChange={(e) => setTaskName(e.target.value)}
/>
```

### Conditional Rendering
Show/hide elements based on conditions:
```javascript
{isLoading ? <Spinner /> : <TasksList />}
{tasks.length === 0 ? <p>No tasks</p> : <TaskList tasks={tasks} />}
```

### Axios & HTTP Requests
**Axios**: JavaScript HTTP client library.

```javascript
// GET request
const response = await axiosInstance.get("/dashboard/stats");

// POST request with data
const response = await axiosInstance.post("/add", {
  taskName: "Buy milk",
  priority: "low"
});

// PATCH (partial update)
await axiosInstance.patch(`/update/${id}`, { completed: true });

// DELETE
await axiosInstance.delete(`/delete/${id}`);
```

### Interceptors
**What:** Middleware that intercepts every request/response.

**In this app:**
- Automatically adds JWT token to Authorization header
- No need to manually add it to every request

```javascript
axiosInstance.interceptors.request.use((config) => {
  config.headers.Authorization = `Bearer ${localStorage.getItem("token")}`;
  return config;
});
```

### Local Storage
**What:** Browser's key-value storage (persists after page reload).

```javascript
localStorage.setItem("token", "jwt_token_here");
localStorage.getItem("token"); // "jwt_token_here"
localStorage.removeItem("token");
```

### Dark Mode Implementation
Using Context API to manage theme globally:
1. ThemeProvider wraps entire app with darkMode state
2. Components use useContext to access darkMode
3. Toggle function updates context
4. All components re-render with new theme

---

## Backend Concepts

### FastAPI
**What:** Modern Python framework for building APIs.

**Key Features:**
- Auto-validation of request data using Pydantic
- Auto-generates API documentation (Swagger UI)
- Async support for high performance
- Type hints for better code clarity

### Async/Await in Backend
```python
async def get_tasks(current_user):
    # Non-blocking database query
    tasks = await tasks_db.find({"user_id": current_user.id}).to_list(None)
    return tasks
```

**Why async matters:** While waiting for database, server can handle other requests.

### Dependency Injection
**What:** A way to provide dependencies to functions.

```python
@router.get("/me")
async def get_current_user(token = Depends(get_current_user)):
    # get_current_user is automatically called and its result passed
    return token.user_info
```

### Routers
**What:** Group related endpoints together.

Each router handles one domain:
- `/auth`: Login/logout
- `/user`: User profile
- `/todotasks`: Task CRUD
- `/projects`: Project CRUD
- `/dashboard`: Statistics
- `/admin`: Admin operations
- `/approval`: User approvals

### Pydantic Models
**What:** Define expected data structure and auto-validate.

```python
class TaskCreate(BaseModel):
    taskName: str  # Required
    priority: Optional[str] = "low"  # Optional with default
    project_id: Optional[str] = None

# Validation happens automatically
# If data doesn't match, returns 422 Unprocessable Entity error
```

### Request/Response Cycle
1. Client sends HTTP request with JSON body
2. FastAPI receives request
3. Pydantic validates against model
4. Handler function processes (with dependencies injected)
5. Return data (auto-converted to JSON)
6. Client receives JSON response

### Status Codes
- **200**: Success
- **201**: Created
- **400**: Bad Request (client error)
- **401**: Unauthorized (need authentication)
- **403**: Forbidden (authenticated but not allowed)
- **404**: Not Found
- **422**: Unprocessable Entity (validation failed)
- **500**: Server Error

---

## Database Concepts

### MongoDB
**What:** NoSQL document database (stores JSON-like documents).

**vs Relational DB (SQL):**
| SQL | MongoDB |
|-----|---------|
| Tables | Collections |
| Rows | Documents |
| Columns | Fields |
| JOIN | Embedding/Reference |

### Collections
Four collections in this app:
1. **users_db**: User accounts
2. **tasks_db**: Tasks
3. **projects_db**: Projects
4. **approvals_db**: Pending user approvals

### Documents
Each document is like a JSON object with flexible structure:
```javascript
{
  _id: ObjectId("507f1f77bcf86cd799439011"),  // Unique ID (auto-generated by MongoDB)
  title: "Buy groceries",
  priority: "high",
  completed: false,
  createdAt: ISODate("2026-03-08T10:30:00Z"),
  user_id: "507f1f77bcf86cd799439012"
}
```

### ObjectId
**What:** MongoDB's unique identifier for each document.
- Auto-generated
- Contains timestamp
- Guaranteed unique

**Issue:** JavaScript can't natively handle ObjectId, so backend converts to string before sending to frontend.

### Relationships in MongoDB

**1. Embedding** (data inside document):
```javascript
// User with tasks embedded
{
  _id: ObjectId(...),
  name: "John",
  tasks: [
    { title: "Task 1", completed: false },
    { title: "Task 2", completed: true }
  ]
}
```

**2. Referencing** (link via ID):
```javascript
// User document
{ _id: ObjectId(...), name: "John" }

// Task document
{ _id: ObjectId(...), title: "Task 1", user_id: ObjectId(...) }
```

**This app uses:** Referencing (user_id in tasks, owner_id in projects)

### Query Operations

```python
# Find one document
user = await users_db.find_one({"email": "john@example.com"})

# Find all documents matching filter
tasks = await tasks_db.find({"user_id": user_id}).to_list(None)

# Count documents
total = await tasks_db.count_documents({"completed": True})

# Insert
await tasks_db.insert_one(task_document)

# Update
await tasks_db.find_one_and_update(
    {"_id": ObjectId(id)},
    {"$set": {"completed": True}}
)

# Delete
await tasks_db.find_one_and_delete({"_id": ObjectId(id)})
```

### Filters
```python
# Exact match
{"role": "admin"}

# Comparison
{"priority": {"$in": ["high", "medium"]}}
{"createdAt": {"$gte": datetime(2026, 3, 1)}}

# Logical
{"$and": [{"completed": True}, {"priority": "high"}]}

# Field exists
{"project_id": {"$exists": True}}
```

### Indexes
Speed up queries on frequently searched fields (implicitly created on _id, email with unique constraint).

### Transactions
Not heavily used in this app, but MongoDB supports ACID transactions for multiple operations.

---

## Authentication & Security

### JWT (JSON Web Token)
**What:** A token that proves who you are, without storing session on server.

**Structure:**
```
eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJqb2huQGV4YW1wbGUuY29tIiwicm9sZSI6ImFkbWluIiwiaXNBcHByb3ZlZCI6dHJ1ZSwiZXhwIjoxNzE0Njc2ODAwfQ.signature
```

Three parts (separated by dots):
1. **Header**: Algorithm and type
2. **Payload**: Claims (data about user)
3. **Signature**: Proves it wasn't tampered with

**Payload in this app:**
```javascript
{
  "sub": "john@example.com",      // Subject: identifies user
  "role": "admin",                // Authorization info
  "isApproved": true,
  "exp": 1714676800              // Expiration timestamp
}
```

### How JWT Works

1. **Login**: User sends credentials → Server verifies → Creates JWT → Sends to client
2. **Subsequent Requests**: Client includes JWT in Authorization header
3. **Verification**: Server decodes JWT, verifies signature, checks expiration
4. **No Session Storage**: Server doesn't need to store sessions (stateless)

**Advantages:**
- Scalable (no server-side session storage)
- Mobile-friendly
- Cross-domain/CORS compatible

### Token Expiration
- Generated with `exp` (expiration) field
- 24 hours in this app (1440 minutes)
- After expiration, token is invalid
- User must log in again

### Password Hashing
**What:** Convert plain text password to irreversible hash before storing.

**Algorithm Used:** Argon2 (memory-hard, slow by design)
- One-way function (can't reverse)
- Slow = harder to brute-force
- Each hash is unique (even for same password, due to salt)

```python
# Hash when storing
hashed = pwd_cxt.hash("password123")

# Verify when logging in
is_correct = pwd_cxt.verify("password123", hashed_from_db)
```

### OAuth2
**What:** Industry standard for authentication.

**OAuth2PasswordBearer in FastAPI:**
- Expects token in Authorization header
- Format: `Authorization: Bearer {token}`
- Automatically extracts token from request

### Role-Based Access Control (RBAC)
**What:** Restrict access based on user role.

In this app:
- Admin can access all resources
- Regular users can access only their own resources

**Implementation:**
```python
@router.get("/admin/users")
async def view_users(current_user=Depends(admin_required)):
    # Only runs if current_user.role == "admin"
```

### Data Isolation
**What:** Ensuring users can only access their own data.

```python
# User tries to access task
task = await tasks_db.find_one({
    "_id": ObjectId(task_id),
    "user_id": str(current_user.id)  # ← Security check
})

# If task_id exists but user_id doesn't match, returns None
```

### CORS (Cross-Origin Resource Sharing)
**What:** Security that prevents unauthorized domains from accessing your API.

**In this app:**
```python
CORSMiddleware(
    app,
    allow_origins=["http://localhost:5173"],  # Only allow frontend
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)
```

---

## API Concepts

### REST (Representational State Transfer)
**What:** Design pattern for APIs using HTTP methods and URLs.

**REST Principles:**
1. **Resources**: Everything is a resource (users, tasks, projects)
2. **HTTP Methods**: GET (read), POST (create), PATCH (update), DELETE (delete)
3. **Stateless**: Each request contains all info needed
4. **URLs represent resources**: `/projects/{id}` not `/getProject?id=123`

### HTTP Methods

| Method | Purpose | Safe? | Idempotent? |
|--------|---------|-------|------------|
| GET | Retrieve data | Yes | Yes |
| POST | Create new resource | No | No |
| PATCH | Partial update | No | Yes* |
| DELETE | Remove resource | No | Yes |

*Idempotent = same result every time you call it

### Request Body
Data sent to server in POST/PATCH requests:
```json
{
  "taskName": "Buy groceries",
  "priority": "high"
}
```

### Query Parameters
Additional info in URL:
```
GET /projects?page=1&limit=10&sort=name
               ↑ query string starts with ?
```

### Path Parameters
Variable part of URL:
```
GET /projects/123
              ↑ path parameter (project ID)
```

### Headers
Metadata about request:
```
Authorization: Bearer token...
Content-Type: application/json
```

### Response Structure
```json
{
  "status": "success",
  "data": { /* actual data */ },
  "error": null
}
```

### API Versioning
Not used in this app, but important concept:
- `/api/v1/tasks` vs `/api/v2/tasks`
- Allows breaking changes without breaking clients

---

## Data Flow Patterns

### Create Task Flow
```
1. User fills form (Frontend)
2. User clicks "Add Task"
3. Validate input (Frontend)
4. axiosInstance.post("/add", data)
5. HTTP Request sent with JWT token
6. Backend receives request
7. Extract token, verify JWT
8. Query user from database
9. Validate input (Pydantic)
10. Create task document
11. Insert to database
12. Return task object
13. Frontend receives response
14. setTasks([...tasks, newTask])
15. Component re-renders with new task
```

### Update Task Flow
```
1. User toggles task checkbox
2. Determine new state (completed: true/false)
3. axiosInstance.patch(`/update/${id}`, {completed: newState})
4. Backend verifies ownership (user_id match)
5. Update only the "completed" field
6. Return success message
7. Frontend updates state
8. UI reflects change immediately
```

### Fetch Data on Mount
```javascript
useEffect(() => {
  axiosInstance.get("/get").then(res => {
    setTasks(res.data);
  });
}, []); // Empty dependency = run once on mount
```

**Why []?** Without it, would fetch every render (infinite loop). With it, runs only once.

### Optimistic Updates
Updating UI before server confirms (for better UX):
```javascript
// Immediately update UI
setTasks(tasks.map(t => 
  t.id === id ? {...t, completed: !t.completed} : t
));

// Then make API call in background
axiosInstance.patch(`/update/${id}`, {completed: !task.completed})
  .catch(() => {
    // Revert if fails
    setTasks(originalTasks);
  });
```

### Filtering & Sorting
**Frontend filtering:**
```javascript
const filtered = tasks.filter(t => t.priority === "high");
```

**Backend filtering (more efficient):**
```python
tasks = await tasks_db.find({"priority": "high"}).to_list(None)
```

---

## Design Patterns

### Separation of Concerns
Each part responsible for one thing:
- **Frontend**: UI and user interaction
- **Backend**: Business logic and data management
- **Database**: Data storage and querying

### MVC (Model-View-Controller)
- **Model**: Data structures (Pydantic models)
- **View**: UI (React components)
- **Controller**: Logic (route handlers)

### Middleware Pattern
Functions that process requests before reaching handler:
```python
async def get_current_user(token = Depends(get_current_user)):
    # Middleware: validates JWT before route runs
```

### Factory Pattern
Creating objects consistently:
```python
def create_access_token(data, expires_delta):
    # Factory for JWT tokens
```

### Repository Pattern
Abstraction over database operations:
```python
# Instead of spreading db queries everywhere
user = await users_db.find_one({"email": email})

# Could be abstracted as
user = await user_repository.find_by_email(email)
```

### Dependency Injection
Providing dependencies rather than creating them:
```python
async def get_tasks(current_user = Depends(get_current_user)):
    # get_current_user is injected, not created here
```

---

## Best Practices

### Frontend Best Practices

1. **Keep Components Small**: Each component should do one thing
2. **Use Hooks**: useState, useEffect, useContext for state management
3. **Prop Drilling**: Avoid passing props through many levels (use Context)
4. **Error Handling**: Always handle API errors with try-catch or .catch()
5. **Loading States**: Show spinner while fetching
6. **Input Validation**: Validate before sending to server
7. **Accessibility**: Use proper HTML elements, ARIA labels

### Backend Best Practices

1. **Validate Input**: Always validate request data (Pydantic does this)
2. **Authorization Checks**: Verify user owns resource before allowing operation
3. **Error Handling**: Return meaningful error messages and status codes
4. **Async Operations**: Use async/await for non-blocking operations
5. **Security**: Never expose sensitive data (passwords, tokens)
6. **Logging**: Log important operations for debugging
7. **Rate Limiting**: Protect against abuse (not in this app, but good idea)

### Database Best Practices

1. **Indexes**: Index frequently queried fields for faster searches
2. **Data Validation**: Validate at database level too
3. **Transactions**: Use for operations affecting multiple documents
4. **Backups**: Regular backups of data
5. **Connection Pooling**: Reuse connections, don't create new ones

### Security Best Practices

1. **Never Trust Client**: Always validate on server
2. **HTTPS**: Use in production (not localhost)
3. **Secrets**: Store in environment variables, not in code
4. **CORS**: Only allow trusted origins
5. **Input Sanitization**: Prevent SQL injection, XSS attacks
6. **Rate Limiting**: Prevent brute force attacks
7. **Secrets Rotation**: Change secrets periodically

---

## Key Features Explained

### Task Management
- **Create**: POST /add with taskName, priority
- **Read**: GET /get for user's tasks
- **Update**: PATCH /update/{id} for status/name
- **Delete**: DELETE /delete/{id}
- **Filter**: By priority, date, or search text

**Key Point**: Tasks belong to users (user_id) and optionally to projects (project_id)

### Project Management
- **Create**: POST /projects (only if approved)
- **View**: GET /projects (admin sees all, users see own)
- **Add Tasks**: POST /projects/{id}/tasks
- **View Details**: GET /projects/{id} with all tasks

**Key Point**: Projects are owned by users (owner_id)

### Dashboard & Statistics
- **Fetch Stats**: GET /dashboard/stats
- **Admin View**: Shows system-wide stats
- **User View**: Shows only their stats

**Key Point**: Filter changes based on role:
```python
if current_user.role == "admin":
    filter = {}  # All tasks
else:
    filter = {"user_id": current_user.id}  # Own tasks
```

### User Approval System
1. New user registers (isApproved = false)
2. Fill approval form with details and image
3. Submit: POST /approval/create
4. Admin reviews: GET /approval/all
5. Admin approves: PUT /admin/approve/{user_id}
6. Now user can create projects

**Key Point**: Unapproved users can view but not create projects

### Role-Based Access
- **Admin**: First user, full access, can approve others
- **User**: Requires approval, limited to own data

**Key Point**: Every request checks role in JWT token

---

## Common Patterns in This App

### 1. Protected Route Pattern
```javascript
<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route path="/admin" element={<AdminDashboard />} />
</Route>
```

### 2. useEffect + setLoading Pattern
```javascript
useEffect(() => {
  setLoading(true);
  axiosInstance.get("/data")
    .then(res => setData(res.data))
    .catch(err => setError(err))
    .finally(() => setLoading(false));
}, []);
```

### 3. Form Submission Pattern
```javascript
const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    await axiosInstance.post("/endpoint", formData);
    // success
  } catch (err) {
    // handle error
  }
};
```

### 4. Conditional Filter Pattern
```python
filter_query = {} if admin else {"user_id": user_id}
results = await db.find(filter_query)
```

---

## Summary

This application demonstrates:
- ✅ Modern React patterns (hooks, context, routing)
- ✅ RESTful API design
- ✅ JWT authentication and authorization
- ✅ NoSQL database design
- ✅ Role-based access control
- ✅ Async/await for non-blocking operations
- ✅ Component reusability
- ✅ Error handling
- ✅ Security best practices
- ✅ Separation of concerns
