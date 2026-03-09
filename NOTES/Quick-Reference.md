# Quick Reference Guide - Task Management App

## Frontend Technologies
| Technology | Purpose | Key Feature |
|------------|---------|------------|
| React | UI Library | Component-based, state management |
| Vite | Build Tool | Fast development server |
| React Router | Navigation | Client-side routing |
| Axios | HTTP Client | API requests with interceptors |
| Tailwind CSS | Styling | Utility-first CSS framework |
| Recharts | Charting | Interactive charts (pie charts used) |

## Backend Technologies
| Technology | Purpose | Key Feature |
|------------|---------|------------|
| FastAPI | Web Framework | Auto-validation, async support |
| Motor | Async MongoDB | Non-blocking database driver |
| Pydantic | Data Validation | Type checking, auto-validation |
| python-jose | JWT | Token generation & verification |
| Argon2 | Password Hashing | Secure password storage |
| python-multipart | File Upload | Handle FormData |

## Key Files

### Frontend Structure
```
Frontend/vite-project/src/
├── App.jsx                 # Main routing setup
├── main.jsx                # Entry point
├── axiosInstance.js        # API interceptor
├── ThemeContext.jsx        # Global theme state
├── ProtectedRoute.jsx      # Route protection
├── Login.jsx               # Login page
├── Register.jsx            # Registration page
├── DashBoard.jsx           # Main user dashboard
├── AdminDashboard.jsx      # Admin dashboard
├── Statistics.jsx          # Dashboard stats
├── Tasks.jsx               # Task management
├── Projects.jsx            # Project management
├── AdminTasks.jsx          # Admin task view
├── AdminApproval.jsx       # Admin approval panel
└── ApprovalForm.jsx        # User approval form
```

### Backend Structure
```
Backend/app/
├── main.py                 # FastAPI app initialization
├── db.py                   # MongoDB connection
├── oauth.py                # JWT authentication
├── schemas.py              # Pydantic models
├── tokenjwt.py             # JWT utilities
├── routers/
│   ├── auth.py             # Login/logout
│   ├── users.py            # User registration & profile
│   ├── todotasks.py        # Task CRUD
│   ├── projects.py         # Project CRUD
│   ├── dashboard.py        # Statistics
│   ├── admin.py            # Admin operations
│   └── approval.py         # User approvals
└── middleware/
    └── admin.py            # Admin-only check
```

## API Endpoints Quick Reference

### Authentication
```
POST   /login              # Login (returns JWT + user)
POST   /logout             # Logout
POST   /user/              # Register new user
GET    /user/me            # Get current user
```

### Tasks
```
POST   /add                # Create task
GET    /get                # Get user's tasks
GET    /get/{id}           # Get single task
PATCH  /update/{id}        # Update task
DELETE /delete/{id}        # Delete task
```

### Projects
```
POST   /projects           # Create project
GET    /projects           # List projects
GET    /projects/{id}      # Get project details
POST   /projects/{id}/tasks # Add task to project
GET    /projects/{id}/tasks # Get tasks in project
DELETE /projects/{id}      # Delete project
```

### Dashboard
```
GET    /dashboard/stats    # Get statistics
```

### Admin Only
```
GET    /admin/view         # View all users (regular users)
PUT    /admin/approve/{id} # Approve user
GET    /admin/tasks        # View all tasks
DELETE /admin/delete/{id}  # Delete any task
```

### Approval System
```
POST   /approval/create    # Submit approval form
GET    /approval/get       # Get current user info
GET    /approval/all       # Get all pending approvals (admin)
```

---

## Common Code Patterns

### Making an API Call (Frontend)
```javascript
try {
  const response = await axiosInstance.get("/endpoint");
  setData(response.data);
} catch (error) {
  console.error("Error:", error);
  setError(error.message);
}
```

### Handling Form Input
```javascript
const [taskName, setTaskName] = useState("");

const handleChange = (e) => {
  setTaskName(e.target.value);
};

return <input value={taskName} onChange={handleChange} />;
```

### Protected Component
```javascript
{isLoading ? (
  <p>Loading...</p>
) : error ? (
  <p>Error: {error}</p>
) : (
  <TasksList tasks={tasks} />
)}
```

### Backend Route Handler
```python
@router.get("/endpoint")
async def get_data(current_user = Depends(get_current_user)):
    # current_user is automatically provided
    # Do something with current_user
    return {"data": "response"}
```

### Database Query
```python
# Find one
user = await users_db.find_one({"email": email})

# Find many
tasks = await tasks_db.find({"user_id": user_id}).to_list(None)

# Count
count = await tasks_db.count_documents({"completed": True})

# Insert
await tasks_db.insert_one(document)

# Update
await tasks_db.find_one_and_update(filter, {"$set": update})

# Delete
await tasks_db.find_one_and_delete(filter)
```

---

## Authentication Flow (Quick)

1. **Register**: User → POST /user/ → Password hashed → User created
2. **Login**: User → POST /login → Password verified → JWT generated → Sent to client
3. **localStorage**: JWT stored in browser
4. **API Calls**: JWT attached to Authorization header automatically
5. **Backend**: JWT decoded → User info extracted → Request processed
6. **Logout**: JWT removed from localStorage

---

## State Management Hierarchy

```
App (global Router)
  ├─ ThemeContext (dark mode globally)
  └─ Routes
      ├─ Login (no state needed)
      ├─ Register (form state)
      ├─ DashBoard (central dashboard)
      │   ├─ Statistics (stats state)
      │   ├─ Tasks (tasks state)
      │   ├─ Projects (projects state)
      │   └─ ApprovalForm (form state)
      └─ AdminDashboard
          ├─ AdminTasks (all tasks state)
          ├─ AdminApproval (approvals state)
          └─ ManageUsers (users state)
```

---

## Error Handling

### HTTP Status Codes Meaning
```
200 OK                    → Success
201 Created               → Resource created
400 Bad Request           → Validation failed
401 Unauthorized          → Need to login
403 Forbidden             → Not allowed (e.g., not approved)
404 Not Found             → Resource doesn't exist
422 Unprocessable Entity  → Data validation error
500 Server Error          → Something broke on server
```

### Common Error Scenarios

| Error | Cause | Solution |
|-------|-------|----------|
| 401 | Token expired/invalid | Login again |
| 403 | Not approved/not admin | Admin approval needed |
| 422 | Invalid input | Check form fields |
| 404 | Resource not found | Verify ID |

---

## Performance Tips

### Frontend
1. Use useCallback for functions passed to children
2. Use useMemo for expensive calculations
3. Lazy load components with React.lazy()
4. Debounce search input

### Backend
1. Add database indexes on frequently queried fields
2. Use async operations to handle concurrent requests
3. Cache static data
4. Limit query results (pagination)

### General
1. Compress images
2. Minify JavaScript/CSS (done by Vite)
3. Use CDN for libraries
4. Enable gzip compression

---

## Debugging Tips

### Frontend
```javascript
// Check state
console.log("Current tasks:", tasks);

// Check API response
console.log("API Response:", response.data);

// Redux DevTools (if using Redux)
// React DevTools browser extension
```

### Backend
```python
# Print to console
print(f"Current user: {current_user}")

# Using logging (better)
import logging
logger = logging.getLogger(__name__)
logger.info(f"Current user: {current_user}")

# FastAPI /docs page shows all endpoints and lets you test them
# Go to http://localhost:8000/docs
```

### MongoDB
```python
# Check database using MongoDB Compass
# Or use mongo shell:
# db.tasks_db.find()
# db.users_db.find()
```

---

## Development Workflow

1. **Start Backend**: `uvicorn app.main:app --reload`
2. **Start Frontend**: `npm run dev`
3. **Make Changes**: Edit files, save (auto-reload)
4. **Test API**: Use /docs page or Postman
5. **Test Frontend**: Check browser
6. **Check Console**: Look for errors
7. **Fix Issues**: Debug using console.log/print

---

## Deployment Checklist

- [ ] Remove console.log statements
- [ ] Set DEBUG=False on backend
- [ ] Use environment variables for secrets
- [ ] Enable HTTPS
- [ ] Set proper CORS origins
- [ ] Use production database
- [ ] Enable rate limiting
- [ ] Set up logging and monitoring
- [ ] Test all endpoints
- [ ] Back up database
